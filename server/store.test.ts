import test from 'node:test';
import assert from 'node:assert/strict';
import RedisMock from 'ioredis-mock';
import { MemoryStore, RedisStore } from './store.ts';

const mem = () => new MemoryStore(60_000, 3);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const fresh = () => {
  const r = new RedisMock();
  void r.flushall(); // ioredis-mock shares one keyspace per process
  return r;
};
const redisStore = (r: any = fresh(), limit = 3) =>
  new RedisStore(r, mem(), 60_000, limit, 'test:');

for (const [name, make] of [
  ['memory', () => mem()],
  ['redis', () => redisStore()],
] as const) {
  test(`${name}: rate limit blocks after max and reports retry seconds`, async () => {
    const s = make();
    assert.equal(await s.rateTake('ai', 'ip1', 2, 60_000), 0);
    assert.equal(await s.rateTake('ai', 'ip1', 2, 60_000), 0);
    assert.ok((await s.rateTake('ai', 'ip1', 2, 60_000)) > 0);
    assert.equal(await s.rateTake('ai', 'ip2', 2, 60_000), 0); // other IP unaffected
  });

  test(`${name}: cache round-trips`, async () => {
    const s = make();
    assert.equal(await s.cacheGet('k'), undefined);
    await s.cacheSet('k', { a: 1 });
    assert.deepEqual(await s.cacheGet('k'), { a: 1 });
  });

  test(`${name}: daily budget stops at the limit`, async () => {
    const s = make();
    assert.deepEqual([await s.budgetTake(), await s.budgetTake(), await s.budgetTake()], [true, true, true]);
    assert.equal(await s.budgetTake(), false);
  });
}

test('redis: state is shared between two instances (the point of Redis)', async () => {
  const shared = fresh();
  const a = redisStore(shared, 2);
  const b = redisStore(shared, 2);
  assert.equal(await a.budgetTake(), true);
  assert.equal(await b.budgetTake(), true);
  assert.equal(await a.budgetTake(), false); // 3rd call across both instances is refused
  assert.equal(await a.rateTake('ai', 'ip', 1, 60_000), 0);
  assert.ok((await b.rateTake('ai', 'ip', 1, 60_000)) > 0);
  await a.cacheSet('x', 7);
  const third = new RedisStore(shared as never, mem(), 60_000, 2, 'test:');
  assert.equal(await third.cacheGet('x'), 7);
});

test('redis: errors fall back to in-process protection, never throw', async () => {
  const broken = {
    on() {},
    multi() { throw new Error('down'); },
    get: async () => { throw new Error('down'); },
    set: async () => { throw new Error('down'); },
    incr: async () => { throw new Error('down'); },
  };
  const s = new RedisStore(broken as never, mem(), 60_000, 2, 'test:');
  assert.equal(await s.rateTake('ai', 'ip', 1, 60_000), 0);
  assert.ok((await s.rateTake('ai', 'ip', 1, 60_000)) > 0);
  await s.cacheSet('k', 1);
  assert.equal(await s.cacheGet('k'), 1);
  assert.equal(await s.budgetTake(), true);
});
