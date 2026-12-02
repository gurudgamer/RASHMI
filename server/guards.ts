/**
 * Small, dependency-free protections for the paid AI endpoint.
 * (In-memory: correct for a single instance. For multiple instances use Redis / an API gateway.)
 */

/** Sliding-window limiter: at most `max` hits per `windowMs` per key. */
export class RateLimiter {
  private hits = new Map<string, number[]>();
  constructor(
    private readonly max: number,
    private readonly windowMs: number,
    private readonly maxKeys = 10_000
  ) {}

  /** Returns 0 if allowed (and records the hit), otherwise seconds until the next slot. */
  take(key: string, now = Date.now()): number {
    const windowStart = now - this.windowMs;
    const recent = (this.hits.get(key) ?? []).filter((t) => t > windowStart);
    if (recent.length >= this.max) {
      this.hits.set(key, recent);
      return Math.max(1, Math.ceil((recent[0] + this.windowMs - now) / 1000));
    }
    recent.push(now);
    this.hits.set(key, recent);
    if (this.hits.size > this.maxKeys) this.prune(windowStart);
    return 0;
  }

  private prune(windowStart: number) {
    for (const [key, times] of this.hits) {
      if (times.every((t) => t <= windowStart)) this.hits.delete(key);
    }
    // Hard cap against key floods: drop oldest insertions.
    while (this.hits.size > this.maxKeys) {
      const first = this.hits.keys().next().value;
      if (first === undefined) break;
      this.hits.delete(first);
    }
  }
}

/** TTL + size-bounded cache (Map preserves insertion order, so eviction is oldest-first). */
export class TtlCache<V> {
  private store = new Map<string, { value: V; expires: number }>();
  constructor(private readonly ttlMs: number, private readonly maxEntries: number) {}

  get(key: string, now = Date.now()): V | undefined {
    const hit = this.store.get(key);
    if (!hit) return undefined;
    if (hit.expires <= now) {
      this.store.delete(key);
      return undefined;
    }
    return hit.value;
  }

  set(key: string, value: V, now = Date.now()): void {
    this.store.delete(key);
    this.store.set(key, { value, expires: now + this.ttlMs });
    while (this.store.size > this.maxEntries) {
      const oldest = this.store.keys().next().value;
      if (oldest === undefined) break;
      this.store.delete(oldest);
    }
  }

  get size(): number {
    return this.store.size;
  }
}

/** Hard ceiling on paid upstream calls per UTC day. */
export class DailyBudget {
  private day = '';
  private used = 0;
  constructor(private readonly limit: number) {}

  tryConsume(now = new Date()): boolean {
    const today = now.toISOString().slice(0, 10);
    if (today !== this.day) {
      this.day = today;
      this.used = 0;
    }
    if (this.used >= this.limit) return false;
    this.used += 1;
    return true;
  }
}

/** Coalesce identical concurrent requests into one upstream call. */
export class InFlight<V> {
  private pending = new Map<string, Promise<V>>();
  run(key: string, fn: () => Promise<V>): Promise<V> {
    const existing = this.pending.get(key);
    if (existing) return existing;
    const p = fn().finally(() => this.pending.delete(key));
    this.pending.set(key, p);
    return p;
  }
}

export function withTimeout<T>(promise: Promise<T>, ms: number, label = 'operation'): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(Object.assign(new Error(`${label} timed out`), { status: 504 })), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

/** Variation seeds cycle through a small fixed set so results are cacheable. */
export function normalizeVariation(seed: unknown, variants = 4): number {
  if (typeof seed !== 'number' || !Number.isFinite(seed) || seed <= 0) return 0;
  return ((Math.floor(seed) - 1) % variants) + 1;
}
