/**
 * Build-time SEO generation. Single source of truth = src/data/catalog.ts.
 *
 * Produces:
 *  - absolute-URL <head> tags (title, description, canonical, Open Graph, Twitter, JSON-LD)
 *  - a crawlable HTML "shell" placed inside #root (replaced by React on load)
 *  - one static HTML page per product at /product/<id>
 *  - sitemap.xml and robots.txt with absolute URLs
 *
 * Nothing here touches the browser, so it can run in Vite config / Node.
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  BRAND_INSTAGRAM_URL,
  BRAND_PHONE_DISPLAY,
  BRAND_PHONE_RAW,
  BRAND_TAGLINE,
  FAQS,
  PRODUCTS,
  buildSingleProductWhatsAppUrl,
  type Product,
} from '../src/data/catalog';
import {
  BRAND_NAME,
  HOME_DESCRIPTION,
  HOME_IMAGE_PATH,
  HOME_OG_DESCRIPTION,
  HOME_TITLE,
  productDescription,
  productTitle,
} from '../src/lib/seoText';


export interface SeoOptions {
  /** Absolute site origin, no trailing slash, e.g. https://roohbyrashmi.com */
  siteUrl: string;
  /** Emit aggregateRating in Product schema. Keep false until ratings are real, verifiable reviews. */
  includeRatings: boolean;
  /** Build date (YYYY-MM-DD) used for sitemap lastmod and priceValidUntil. */
  today: string;
}

export { BRAND_NAME };
export const DEFAULT_SITE_URL = 'https://example.com';

export function normalizeSiteUrl(raw: string | undefined): { url: string; isPlaceholder: boolean } {
  const trimmed = (raw ?? '').trim().replace(/\/+$/, '');
  if (!trimmed || !/^https?:\/\//i.test(trimmed)) {
    return { url: DEFAULT_SITE_URL, isPlaceholder: true };
  }
  return { url: trimmed, isPlaceholder: false };
}

export function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** JSON for embedding inside <script>: neutralise sequences that could close the tag. */
function jsonForScript(data: unknown): string {
  return JSON.stringify(data, null, 2)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function productUrl(siteUrl: string, product: Product): string {
  return `${siteUrl}/product/${product.id}`;
}

function absolute(siteUrl: string, p: string): string {
  return /^https?:\/\//i.test(p) ? p : `${siteUrl}${p.startsWith('/') ? '' : '/'}${p}`;
}

function priceValidUntil(today: string): string {
  return `${Number(today.slice(0, 4)) + 1}-12-31`;
}

export function productCategoryLabel(product: Product): string {
  return product.category === 'attar' ? `${product.family} Attar` : product.family;
}

/* ------------------------------ JSON-LD ------------------------------ */

function organization(siteUrl: string) {
  return {
    '@type': 'Store',
    '@id': `${siteUrl}/#organization`,
    name: BRAND_NAME,
    url: `${siteUrl}/`,
    slogan: BRAND_TAGLINE,
    description:
      'Luxury non-alcoholic attars, essential oils, car perfumes and natural botanical fragrances crafted for lasting wear and gifting.',
    telephone: `+${BRAND_PHONE_RAW.replace(/^(\d{2})(\d{5})(\d{5})$/, '$1-$2-$3')}`,
    logo: absolute(siteUrl, '/icon-512.png'),
    image: absolute(siteUrl, HOME_IMAGE_PATH),
    sameAs: [BRAND_INSTAGRAM_URL],
    priceRange: `₹${Math.min(...PRODUCTS.map((p) => p.price))} - ₹${Math.max(
      ...PRODUCTS.map((p) => p.price)
    )}`,
    currenciesAccepted: 'INR',
    areaServed: { '@type': 'Country', name: 'India' },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: `+${BRAND_PHONE_RAW.replace(/^(\d{2})(\d{5})(\d{5})$/, '$1-$2-$3')}`,
      contactType: 'sales',
      availableLanguage: ['English', 'Hindi'],
    },
  };
}

export function buildHomeJsonLd(opts: SeoOptions) {
  const { siteUrl } = opts;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      organization(siteUrl),
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: `${siteUrl}/`,
        name: BRAND_NAME,
        inLanguage: 'en-IN',
        publisher: { '@id': `${siteUrl}/#organization` },
      },
      {
        '@type': 'ItemList',
        '@id': `${siteUrl}/#catalog`,
        name: `${BRAND_NAME} Fragrance & Wellness Collection`,
        numberOfItems: PRODUCTS.length,
        itemListElement: PRODUCTS.map((p, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          url: productUrl(siteUrl, p),
          name: p.orderName,
        })),
      },
      {
        '@type': 'FAQPage',
        '@id': `${siteUrl}/#faq`,
        mainEntity: FAQS.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer },
        })),
      },
    ],
  };
}

export function buildProductJsonLd(product: Product, opts: SeoOptions) {
  const { siteUrl } = opts;
  const url = productUrl(siteUrl, product);
  const productNode: Record<string, unknown> = {
    '@type': 'Product',
    '@id': `${url}#product`,
    sku: product.sku,
    name: product.orderName,
    url,
    image: absolute(siteUrl, product.image),
    brand: { '@type': 'Brand', name: BRAND_NAME },
    description: product.description,
    category: productCategoryLabel(product),
    offers: {
      '@type': 'Offer',
      url,
      priceCurrency: 'INR',
      price: String(product.price),
      priceValidUntil: priceValidUntil(opts.today),
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@id': `${siteUrl}/#organization` },
    },
  };
  if (opts.includeRatings && product.reviewCount > 0) {
    productNode.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: String(product.rating),
      reviewCount: String(product.reviewCount),
    };
  }
  return {
    '@context': 'https://schema.org',
    '@graph': [
      organization(siteUrl),
      productNode,
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
          { '@type': 'ListItem', position: 2, name: 'Collection', item: `${siteUrl}/#collection` },
          { '@type': 'ListItem', position: 3, name: product.name, item: url },
        ],
      },
    ],
  };
}

/* ------------------------------ <head> ------------------------------ */

interface HeadInput {
  title: string;
  description: string;
  ogDescription?: string;
  url: string;
  image: string;
  imageAlt: string;
  ogType: 'website' | 'product';
  jsonLd: unknown;
}

function headTags(h: HeadInput): string {
  const ogDesc = h.ogDescription ?? h.description;
  return [
    `<title>${esc(h.title)}</title>`,
    `<meta name="description" content="${esc(h.description)}" />`,
    `<link rel="canonical" href="${esc(h.url)}" />`,
    `<meta property="og:type" content="${h.ogType}" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:site_name" content="${esc(BRAND_NAME)}" />`,
    `<meta property="og:url" content="${esc(h.url)}" />`,
    `<meta property="og:title" content="${esc(h.title)}" />`,
    `<meta property="og:description" content="${esc(ogDesc)}" />`,
    `<meta property="og:image" content="${esc(h.image)}" />`,
    `<meta property="og:image:alt" content="${esc(h.imageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(h.title)}" />`,
    `<meta name="twitter:description" content="${esc(ogDesc)}" />`,
    `<meta name="twitter:image" content="${esc(h.image)}" />`,
    `<meta name="twitter:image:alt" content="${esc(h.imageAlt)}" />`,
    `<script type="application/ld+json">\n${jsonForScript(h.jsonLd)}\n</script>`,
  ].join('\n    ');
}

export function homeHead(opts: SeoOptions): string {
  return headTags({
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    ogDescription: HOME_OG_DESCRIPTION,
    url: `${opts.siteUrl}/`,
    image: absolute(opts.siteUrl, HOME_IMAGE_PATH),
    imageAlt:
      'Rooh by Rashmi luxury non-alcoholic Rose Oudh attar, car perfume, botanical hair sprays, and rose water collection',
    ogType: 'website',
    jsonLd: buildHomeJsonLd(opts),
  });
}

export function productHead(product: Product, opts: SeoOptions): string {
  return headTags({
    title: productTitle(product),
    description: productDescription(product),
    url: productUrl(opts.siteUrl, product),
    image: absolute(opts.siteUrl, product.image),
    imageAlt: product.alt,
    ogType: 'product',
    jsonLd: buildProductJsonLd(product, opts),
  });
}

/* --------------------- crawlable shell inside #root --------------------- */

const SHELL_STYLE = `<style>.seo-shell{max-width:960px;margin:0 auto;padding:2rem 1.25rem;font-family:Georgia,serif;color:#181411;line-height:1.6}.seo-shell a{color:#1e5b41}.seo-shell h1{font-size:2rem;line-height:1.15;margin:.5rem 0 1rem}.seo-shell ul{padding-left:1.1rem}</style>`;

export function homeShell(opts: SeoOptions): string {
  const items = PRODUCTS.map(
    (p) =>
      `<li><a href="/product/${esc(p.id)}">${esc(p.orderName)}</a> – ${esc(p.description)} (₹${p.price})</li>`
  ).join('');
  const faqs = FAQS.map(
    (f) => `<h3>${esc(f.question)}</h3><p>${esc(f.answer)}</p>`
  ).join('');
  return `${SHELL_STYLE}<div class="seo-shell"><header><p><em>${esc(BRAND_TAGLINE)}</em></p><h1>Luxury Non-Alcoholic Attars &amp; Natural Fragrances</h1><p>Concentrated non-alcoholic attars in gold-finished roll-on bottles. Long lasting, rich in oud, rose, musk and spice, and presented in a gift-ready box with a thank-you card.</p></header><main><h2>The Collection</h2><ul>${items}</ul><h2>Frequently asked questions</h2>${faqs}<p>Order on <a href="https://wa.me/${BRAND_PHONE_RAW}">WhatsApp</a> or call <a href="tel:+${BRAND_PHONE_RAW}">${esc(BRAND_PHONE_DISPLAY)}</a>. Follow us on <a href="${esc(BRAND_INSTAGRAM_URL)}" rel="noopener">Instagram</a>.</p></main></div>`;
}

export function productShell(product: Product): string {
  const others = PRODUCTS.filter((p) => p.id !== product.id)
    .map((p) => `<li><a href="/product/${esc(p.id)}">${esc(p.orderName)}</a></li>`)
    .join('');
  const lifecycle = product.lifecycle
    .map((s) => `<li><strong>${esc(s.label)}</strong> (${esc(s.windowLabel)}): ${esc(s.notes)}</li>`)
    .join('');
  return `${SHELL_STYLE}<div class="seo-shell"><nav aria-label="Breadcrumb"><a href="/">Home</a> › <a href="/#collection">Collection</a> › ${esc(product.name)}</nav><main><h1>${esc(product.orderName)}</h1><p>${esc(product.description)}</p><p><strong>₹${product.price}</strong>${product.volume ? ` · ${esc(product.volume)}` : ''} · ${esc(product.family)} · ${esc(product.intensity)} intensity</p><p><strong>Notes:</strong> ${esc(product.notes)}</p><ul>${lifecycle}</ul><p><a href="${esc(buildSingleProductWhatsAppUrl(product, 1))}" rel="noopener">Order ${esc(product.name)} on WhatsApp</a></p><h2>More from ${esc(BRAND_NAME)}</h2><ul>${others}</ul></main></div>`;
}

/* ------------------------- sitemap / robots ------------------------- */

export function buildSitemap(opts: SeoOptions): string {
  const urls = [
    { loc: `${opts.siteUrl}/`, priority: '1.0', changefreq: 'weekly' },
    ...PRODUCTS.map((p) => ({
      loc: productUrl(opts.siteUrl, p),
      priority: '0.8',
      changefreq: 'monthly',
    })),
  ];
  const body = urls
    .map(
      (u) =>
        `  <url>\n    <loc>${esc(u.loc)}</loc>\n    <lastmod>${opts.today}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

export function buildRobots(opts: SeoOptions): string {
  return `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${opts.siteUrl}/sitemap.xml\n`;
}

/* --------------------- template injection (index.html) --------------------- */

export const HEAD_START = '<!--SEO_HEAD-->';
export const HEAD_END = '<!--/SEO_HEAD-->';
export const SHELL_START = '<!--PRERENDER-->';
export const SHELL_END = '<!--/PRERENDER-->';

/** Fill the placeholders in the source index.html with the home-page SEO block. */
export function injectHome(html: string, opts: SeoOptions): string {
  if (!html.includes(HEAD_START) || !html.includes(SHELL_START)) {
    throw new Error(
      `index.html must contain ${HEAD_START} and ${SHELL_START} placeholders (see scripts/seo.ts).`
    );
  }
  return html
    .replace(HEAD_START, `${HEAD_START}\n    ${homeHead(opts)}\n    ${HEAD_END}`)
    .replace(SHELL_START, `${SHELL_START}${homeShell(opts)}${SHELL_END}`);
}

function swapBlock(html: string, start: string, end: string, replacement: string): string {
  const s = html.indexOf(start);
  const e = html.indexOf(end);
  if (s === -1 || e === -1 || e < s) {
    throw new Error(
      `Could not find ${start} … ${end} in the built index.html; product pages were NOT generated.`
    );
  }
  return `${html.slice(0, s + start.length)}${replacement}${html.slice(e)}`;
}

/** Take the built home index.html and derive a product page from it. */
export function renderProductPage(builtHomeHtml: string, product: Product, opts: SeoOptions): string {
  let html = swapBlock(builtHomeHtml, HEAD_START, HEAD_END, `\n    ${productHead(product, opts)}\n    `);
  html = swapBlock(html, SHELL_START, SHELL_END, productShell(product));
  return html;
}

/**
 * Post-build step: write sitemap, robots and /product/<id>/index.html into distDir.
 * Requires distDir/index.html to have been produced from a template that went through injectHome().
 */
export function writeSeoOutputs(distDir: string, opts: SeoOptions): string[] {
  const written: string[] = [];
  const homePath = path.join(distDir, 'index.html');
  const home = fs.readFileSync(homePath, 'utf8');

  for (const product of PRODUCTS) {
    const html = renderProductPage(home, product, opts);
    const dir = path.join(distDir, 'product', product.id);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), html);
    written.push(`product/${product.id}/index.html`);
  }
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), buildSitemap(opts));
  fs.writeFileSync(path.join(distDir, 'robots.txt'), buildRobots(opts));
  written.push('sitemap.xml', 'robots.txt');
  return written;
}
