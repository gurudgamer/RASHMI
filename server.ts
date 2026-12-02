import 'dotenv/config';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import compression from 'compression';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { PRODUCTS } from './src/data/catalog.ts';
import { InFlight, RateLimiter, normalizeVariation, withTimeout } from './server/guards.ts';
import { createStore } from './server/store.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const GEMINI_MODEL = process.env.GEMINI_MODEL?.trim() || 'gemini-4-hydrogen';

const AI_RATE_PER_MINUTE = Number(process.env.AI_RATE_LIMIT_PER_MIN) || 6;
const AI_RATE_PER_HOUR = Number(process.env.AI_RATE_LIMIT_PER_HOUR) || 30;
const AI_DAILY_BUDGET = Number(process.env.AI_DAILY_BUDGET) || 500;
const AI_TIMEOUT_MS = Number(process.env.AI_TIMEOUT_MS) || 25_000;
const AI_CACHE_TTL_MS = (Number(process.env.AI_CACHE_TTL_HOURS) || 24) * 3_600_000;

interface ServerAttarSpec {
  id: string;
  name: string;
  family: string;
  intensity: 'Light' | 'Moderate' | 'Intense';
  notes: string;
  topNotes: string;
  heartNotes: string;
  baseNotes: string;
}

// Single source of truth: derived from src/data/catalog.ts (no second hand-maintained copy).
const ATTAR_CATALOG: Record<string, ServerAttarSpec> = Object.fromEntries(
  PRODUCTS.filter((p) => p.category === 'attar').map((p) => [
    p.id,
    {
      id: p.id,
      name: p.name,
      family: p.family,
      intensity: p.intensity,
      notes: p.notes,
      topNotes: p.lifecycle[0].notes,
      heartNotes: p.lifecycle[1].notes,
      baseNotes: p.lifecycle[2].notes,
    } satisfies ServerAttarSpec,
  ])
);
const PRODUCT_IDS = new Set(PRODUCTS.map((p) => p.id));

const ALLOWED_OCCASIONS: Record<string, string> = {
  daily: 'Signature Daily Wear',
  festive: 'Festive & Wedding Celebrations',
  evening: 'Candlelit Evening & Dinner',
  gifting: 'Bespoke Gift Creation',
};

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function generateWithRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: number }).status)
          : 0;
      const isRetryable = status === 0 || status >= 500;
      if (!isRetryable || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 450 * attempt));
    }
  }
  throw lastError;
}

const BLEND_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    blendName: {
      type: Type.STRING,
      description: 'Evocative 2 to 4 word luxury perfumery title for the bespoke blend.',
    },
    poeticSubtitle: {
      type: Type.STRING,
      description: 'A refined 5 to 9 word sensory subtitle describing the blend mood.',
    },
    scentStory: {
      type: Type.STRING,
      description:
        'A rich, bespoke 2 to 3 sentence custom scent description weaving the exact olfactory notes of the selected Rooh attars together.',
    },
    evolutionArc: {
      type: Type.OBJECT,
      properties: {
        opening: {
          type: Type.STRING,
          description: 'First 1.5 hours on skin: how the top notes greet the senses together.',
        },
        heart: {
          type: Type.STRING,
          description: 'Hours 1.5 to 5.5: how the central botanicals, florals, woods, or spices intertwine.',
        },
        dryDown: {
          type: Type.STRING,
          description: 'Hours 5.5 to 10: the lingering oil base trail left on warm pulse points.',
        },
      },
      required: ['opening', 'heart', 'dryDown'],
    },
    layeringOrder: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          attarName: {
            type: Type.STRING,
            description: 'Exact name of one of the selected Rooh attars.',
          },
          placement: {
            type: Type.STRING,
            description: 'Specific pulse-point placement advice (e.g. inner wrists, collarbones, behind ears).',
          },
          ratioTip: {
            type: Type.STRING,
            description: 'Brief proportion guidance (e.g. 2 light glides as anchor, 1 soft veil touch).',
          },
        },
        required: ['attarName', 'placement', 'ratioTip'],
      },
      description: 'Ordered layering sequence from heaviest anchor base to lightest top veil.',
    },
    bestOccasion: {
      type: Type.STRING,
      description: 'Concise 1-sentence recommendation for ideal seasons, time of day, and attire.',
    },
    vibeKeywords: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Exactly 3 crisp 1-2 word sensory adjectives capturing the blend character.',
    },
  },
  required: [
    'blendName',
    'poeticSubtitle',
    'scentStory',
    'evolutionArc',
    'layeringOrder',
    'bestOccasion',
    'vibeKeywords',
  ],
};

interface BlendPayload {
  blendName: string;
  poeticSubtitle: string;
  scentStory: string;
  evolutionArc: { opening: string; heart: string; dryDown: string };
  layeringOrder: { attarName: string; placement: string; ratioTip: string }[];
  bestOccasion: string;
  vibeKeywords: string[];
}

function isValidBlend(value: unknown): value is BlendPayload {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Partial<BlendPayload>;
  return (
    typeof v.blendName === 'string' &&
    typeof v.poeticSubtitle === 'string' &&
    typeof v.scentStory === 'string' &&
    typeof v.bestOccasion === 'string' &&
    typeof v.evolutionArc === 'object' &&
    v.evolutionArc !== null &&
    typeof v.evolutionArc.opening === 'string' &&
    typeof v.evolutionArc.heart === 'string' &&
    typeof v.evolutionArc.dryDown === 'string' &&
    Array.isArray(v.layeringOrder) &&
    v.layeringOrder.length > 0 &&
    Array.isArray(v.vibeKeywords)
  );
}

function parseTrustProxy(raw: string | undefined): boolean | number | string {
  if (!raw) return false;
  if (raw === 'true') return 1;
  if (/^\d+$/.test(raw)) return Number(raw);
  return raw;
}

const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

function securityHeaders(_req: Request, res: Response, next: NextFunction) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  if (IS_PROD) {
    // CSP is production-only: the Vite dev server needs inline scripts for HMR.
    res.setHeader('Content-Security-Policy', CSP);
    res.setHeader('Strict-Transport-Security', 'max-age=15552000; includeSubDomains');
  }
  next();
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', parseTrustProxy(process.env.TRUST_PROXY));
  app.use(securityHeaders);
  app.use(compression());
  app.use(express.json({ limit: '16kb' }));

  // Shared across instances when REDIS_URL is set; per-process otherwise.
  const store = createStore({
    redisUrl: process.env.REDIS_URL,
    cacheTtlMs: AI_CACHE_TTL_MS,
    dailyLimit: AI_DAILY_BUDGET,
  });
  console.log(`[guards] AI limits/cache/budget backend: ${store.kind}`);
  const aiInFlight = new InFlight<BlendPayload>();
  const intentLimiter = new RateLimiter(30, 60_000);

  app.get('/healthz', (_req, res) => {
    res.json({ ok: true });
  });

  // Lightweight order-intent funnel: product ids + quantities only (no personal data).
  app.post('/api/order-intent', (req: Request, res: Response) => {
    if (intentLimiter.take(req.ip ?? 'unknown') > 0) {
      res.status(429).end();
      return;
    }
    const items = (req.body as { items?: unknown } | undefined)?.items;
    if (!Array.isArray(items) || items.length === 0 || items.length > 30) {
      res.status(400).end();
      return;
    }
    const clean: { id: string; quantity: number }[] = [];
    for (const raw of items) {
      const entry = raw as { id?: unknown; quantity?: unknown };
      if (
        typeof entry?.id === 'string' &&
        (PRODUCT_IDS.has(entry.id) || entry.id === 'attar-of-the-month-sub') &&
        typeof entry.quantity === 'number' &&
        Number.isInteger(entry.quantity) &&
        entry.quantity >= 1 &&
        entry.quantity <= 99
      ) {
        clean.push({ id: entry.id, quantity: entry.quantity });
      }
    }
    if (clean.length === 0) {
      res.status(400).end();
      return;
    }
    const record = JSON.stringify({ at: new Date().toISOString(), items: clean });
    console.log(`[order-intent] ${record}`);
    const logFile = process.env.ORDER_INTENT_LOG?.trim();
    if (logFile) {
      fs.appendFile(logFile, `${record}\n`, () => undefined);
    }
    res.status(204).end();
  });

  app.post('/api/mixologist/describe', async (req: Request, res: Response) => {
    const body = req.body as {
      attarIds?: unknown;
      occasion?: unknown;
      variationSeed?: unknown;
    };

    if (!Array.isArray(body?.attarIds)) {
      res.status(400).json({ error: 'Please select 2 or 3 Rooh attars to compose a custom blend.' });
      return;
    }

    const uniqueValidIds = Array.from(
      new Set(
        body.attarIds.filter(
          (id): id is string => typeof id === 'string' && Object.hasOwn(ATTAR_CATALOG, id)
        )
      )
    );

    if (uniqueValidIds.length < 2 || uniqueValidIds.length > 3) {
      res.status(400).json({
        error: 'Select between 2 and 3 distinct Rooh attars to create your signature blend.',
      });
      return;
    }

    const occasionKey =
      typeof body.occasion === 'string' && Object.hasOwn(ALLOWED_OCCASIONS, body.occasion)
        ? body.occasion
        : 'daily';
    const occasionLabel = ALLOWED_OCCASIONS[occasionKey];
    const variation = normalizeVariation(body.variationSeed);

    const respond = (blend: BlendPayload) =>
      res.json({ blend, attarIds: uniqueValidIds, occasion: occasionKey });

    // 1) Cache: identical requests never reach the paid API again.
    const cacheKey = `${[...uniqueValidIds].sort().join('+')}|${occasionKey}|${variation}`;
    const cached = await store.cacheGet<BlendPayload>(cacheKey);
    if (cached) {
      respond(cached);
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'The AI Mixologist is unavailable because the Gemini API key is not configured. Please verify your key in Settings > Secrets.',
      });
      return;
    }

    // 2) Abuse protection: per-IP limits, then a global daily spend ceiling.
    const clientKey = req.ip ?? 'unknown';
    const waitMinute = await store.rateTake('ai-min', clientKey, AI_RATE_PER_MINUTE, 60_000);
    const waitHour =
      waitMinute === 0 ? await store.rateTake('ai-hour', clientKey, AI_RATE_PER_HOUR, 3_600_000) : 0;
    const wait = Math.max(waitMinute, waitHour);
    if (wait > 0) {
      res.setHeader('Retry-After', String(wait));
      res.status(429).json({
        error: 'You are composing blends very quickly. Please wait a moment and try again.',
      });
      return;
    }
    if (!(await store.budgetTake())) {
      res.status(503).json({
        error: 'The AI Mixologist has reached its daily limit. Please try again tomorrow.',
      });
      return;
    }

    const selectedAttars = uniqueValidIds.map((id) => ATTAR_CATALOG[id]);
    const attarBrief = selectedAttars
      .map(
        (attar, idx) =>
          `${idx + 1}. ${attar.name} (${attar.family}, ${attar.intensity} intensity)\n   - Notes: ${attar.notes}\n   - Top: ${attar.topNotes}\n   - Heart: ${attar.heartNotes}\n   - Base: ${attar.baseNotes}`
      )
      .join('\n');

    const variationNote =
      variation > 0
        ? `Offer a fresh, distinct creative angle and blend title (variation #${variation}).`
        : '';

    const prompt = [
      `Compose a bespoke signature blend description for a customer layering these ${selectedAttars.length} non-alcoholic Rooh by Rashmi attars:`,
      attarBrief,
      `Intended wear direction: ${occasionLabel}.`,
      variationNote,
      'Ensure the layeringOrder array includes every selected attar exactly once, ordered from deepest base anchor to brightest top veil.',
    ]
      .filter(Boolean)
      .join('\n\n');

    try {
      // 3) One upstream call per distinct key, with a hard timeout.
      const blend = await aiInFlight.run(cacheKey, async () => {
        const response = await withTimeout(
          generateWithRetry(() =>
            ai.models.generateContent({
              model: GEMINI_MODEL,
              contents: prompt,
              config: {
                systemInstruction:
                  'You are the master perfumer for Rooh by Rashmi ("Khushboo Jo Dil Chhoo Le"), an Indian luxury house of concentrated, non-alcoholic attar perfume oils. Write with refined, sensory, editorial poise—never generic hype or clichés. Ground every description accurately in the exact olfactory notes of the selected attars and explain how oil-based layering unfolds across 8 to 10 hours on warm pulse points.',
                responseMimeType: 'application/json',
                responseSchema: BLEND_RESPONSE_SCHEMA,
                thinkingConfig: {
                  thinkingLevel: ThinkingLevel.LOW,
                },
              },
            })
          ),
          AI_TIMEOUT_MS,
          'Gemini request'
        );

        const rawText = (response.text ?? '').trim();
        if (!rawText) {
          throw Object.assign(new Error('empty response'), { status: 502 });
        }
        const parsed: unknown = JSON.parse(rawText);
        if (!isValidBlend(parsed)) {
          throw Object.assign(new Error('malformed blend'), { status: 502 });
        }
        await store.cacheSet(cacheKey, parsed);
        return parsed;
      });

      respond(blend);
    } catch (err: unknown) {
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: number }).status)
          : 500;
      const errMessage =
        err instanceof Error ? err.message : 'Unable to reach the AI Mixologist service.';

      if (status === 400 || status === 403) {
        res.status(status).json({
          error:
            'Unable to authenticate with the Gemini API. Please check your API key in Settings > Secrets.',
        });
        return;
      }

      if (status === 429) {
        res.status(429).json({
          error:
            'The AI Mixologist is temporarily busy due to rate limits. Please wait a moment and try again.',
        });
        return;
      }

      console.error('[Mixologist API Error]', errMessage);
      res.status(502).json({
        error: 'We could not compose your custom blend right now. Please try again in a moment.',
      });
    }
  });

  // Unknown API routes must be JSON 404s, never the SPA HTML.
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : undefined,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const indexFile = path.join(distDir, 'index.html');
    const noCache = { 'Cache-Control': 'no-cache' };

    app.use(
      express.static(distDir, {
        index: false, // HTML is served by the explicit routes below
        redirect: false, // /product/<id> is a directory in dist/; don't 301 it to a trailing slash (canonical has none)
        setHeaders(res, filePath) {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            // Vite fingerprints files in /assets, so they can be cached forever.
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else {
            res.setHeader('Cache-Control', 'public, max-age=604800');
          }
        },
      })
    );

    // Pre-rendered product pages (real HTML, unique title/meta/JSON-LD per product).
    app.get('/product/:id', (req: Request, res: Response) => {
      const id = String(req.params.id);
      if (!PRODUCT_IDS.has(id)) {
        res.status(404).set(noCache).sendFile(indexFile);
        return;
      }
      const pageFile = path.join(distDir, 'product', id, 'index.html');
      res.set(noCache).sendFile(fs.existsSync(pageFile) ? pageFile : indexFile);
    });

    app.get('/', (_req, res) => {
      res.set(noCache).sendFile(indexFile);
    });

    // Anything else: missing files (have an extension) are real 404s; other paths get the app.
    app.get('*', (req: Request, res: Response) => {
      if (path.extname(req.path)) {
        res.status(404).type('text/plain').send('Not found');
        return;
      }
      res.set(noCache).sendFile(indexFile);
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Rooh by Rashmi server running on http://0.0.0.0:${PORT}`);
  });

  const shutdown = () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
