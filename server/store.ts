/**
 * Shared state for the paid AI endpoint (rate limits, response cache, daily budget).
 *
 * - With REDIS_URL set, state lives in Redis, so limits/cache/budget hold across every
 *   server instance.
 * - Without it (or if Redis errors at runtime) it falls back to the in-process guards,
 *   which are correct for one instance. Redis trouble degrades protection to per-instance;
 *   it never disables it and never takes the endpoint down.
 */
import { Redis } from 'ioredis';
import { DailyBudget, RateLimiter, TtlCache } from './guards.ts';

export interface GuardStore {
  /** 0 if allowed (hit recorded), else seconds until the next slot. */
  rateTake(scope: string, key: string, max: number, windowMs: number): Promise<number>;
  cacheGet<T>(key: string): Promise<T | undefined>;
  cacheSet<T>(key: string, value: T): Promise<void>;
  /** True if a paid call may be made today (UTC); consumes one unit. */
  budgetTake(): Promise<boolean>;
  readonly kind: 'memory' | 'redis';
}

export class MemoryStore implements GuardStore {
  readonly kind = 'memory' as const;
  private limiters = new Map<string, RateLimiter>();
  private cache: TtlCache<unknown>;
  private budget: DailyBudget;

  constructor(cacheTtlMs: number, dailyLimit: number, cacheMax = 1_000) {
    this.cache = new TtlCache<unknown>(cacheTtlMs, cacheMax);
    this.budget = new DailyBudget(dailyLimit);
  }

  async rateTake(scope: string, key: string, max: number, windowMs: number) {
    const id = `${scope}:${max}:${windowMs}`;
    let l = this.limiters.get(id);
    if (!l) this.limiters.set(id, (l = new RateLimiter(max, windowMs)));
    return l.take(key);
  }
  async cacheGet<T>(key: string) {
    return this.cache.get(key) as T | undefined;
  }
  async cacheSet<T>(key: string, value: T) {
    this.cache.set(key, value);
  }
  async budgetTake() {
    return this.budget.tryConsume();
  }
}

export class RedisStore implements GuardStore {
  readonly kind = 'redis' as const;

  constructor(
    private readonly redis: Redis,
    private readonly fallback: MemoryStore,
    private readonly cacheTtlMs: number,
    private readonly dailyLimit: number,
    private readonly prefix = 'rooh:'
  ) {
    // Without a listener ioredis logs every reconnect error and can crash on 'error'.
    this.redis.on('error', (err: Error) => console.error('[redis]', err.message));
  }

  /** Fixed-window counter: INCR + TTL in one MULTI; expire is (re)set if the key has none. */
  async rateTake(scope: string, key: string, max: number, windowMs: number) {
    try {
      const k = `${this.prefix}rl:${scope}:${windowMs}:${key}`;
      const res = await this.redis.multi().incr(k).pttl(k).exec();
      if (!res) throw new Error('multi failed');
      const count = Number(res[0][1]);
      let ttl = Number(res[1][1]);
      if (ttl < 0) {
        await this.redis.pexpire(k, windowMs); // never leave a counter without a TTL
        ttl = windowMs;
      }
      return count > max ? Math.max(1, Math.ceil(ttl / 1000)) : 0;
    } catch {
      return this.fallback.rateTake(scope, key, max, windowMs);
    }
  }

  async cacheGet<T>(key: string) {
    try {
      const raw = await this.redis.get(`${this.prefix}cache:${key}`);
      if (raw === null) return this.fallback.cacheGet<T>(key);
      return JSON.parse(raw) as T;
    } catch {
      return this.fallback.cacheGet<T>(key);
    }
  }

  async cacheSet<T>(key: string, value: T) {
    await this.fallback.cacheSet(key, value); // cheap local copy, also covers Redis outages
    try {
      await this.redis.set(`${this.prefix}cache:${key}`, JSON.stringify(value), 'PX', this.cacheTtlMs);
    } catch {
      /* local copy already stored */
    }
  }

  async budgetTake() {
    try {
      const day = new Date().toISOString().slice(0, 10);
      const k = `${this.prefix}budget:${day}`;
      const used = await this.redis.incr(k);
      if (used === 1) await this.redis.expire(k, 3 * 24 * 3600);
      return used <= this.dailyLimit;
    } catch {
      return this.fallback.budgetTake();
    }
  }
}

export function createStore(opts: {
  redisUrl?: string;
  cacheTtlMs: number;
  dailyLimit: number;
}): GuardStore {
  const memory = new MemoryStore(opts.cacheTtlMs, opts.dailyLimit);
  const url = opts.redisUrl?.trim();
  if (!url) return memory;
  const redis = new Redis(url, {
    maxRetriesPerRequest: 1,
    enableOfflineQueue: false, // fail fast to the fallback instead of queueing while down
    connectTimeout: 3_000,
    lazyConnect: false,
  });
  return new RedisStore(redis, memory, opts.cacheTtlMs, opts.dailyLimit);
}
