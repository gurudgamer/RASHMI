import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  DailyBudget,
  InFlight,
  RateLimiter,
  TtlCache,
  normalizeVariation,
  withTimeout,
} from './guards.ts';

test('RateLimiter blocks after max hits and frees slots after the window', () => {
  const rl = new RateLimiter(3, 60_000);
  assert.equal(rl.take('a', 0), 0);
  assert.equal(rl.take('a', 1), 0);
  assert.equal(rl.take('a', 2), 0);
  assert.ok(rl.take('a', 3) > 0);
  assert.equal(rl.take('b', 3), 0);
  assert.equal(rl.take('a', 60_001), 0);
});

test('TtlCache evicts oldest entries and expires by TTL', () => {
  const c = new TtlCache<number>(1000, 2);
  c.set('x', 1, 0);
  c.set('y', 2, 0);
  c.set('z', 3, 0);
  assert.equal(c.get('x', 1), undefined);
  assert.equal(c.get('z', 1), 3);
  assert.equal(c.get('z', 1001), undefined);
});

test('DailyBudget caps calls per UTC day and resets', () => {
  const b = new DailyBudget(2);
  const day = new Date('2026-12-02T10:00:00Z');
  assert.ok(b.tryConsume(day));
  assert.ok(b.tryConsume(day));
  assert.ok(!b.tryConsume(day));
  assert.ok(b.tryConsume(new Date('2026-12-03T00:00:01Z')));
});

test('InFlight coalesces identical concurrent calls', async () => {
  let calls = 0;
  const f = new InFlight<number>();
  const slow = () =>
    new Promise<number>((r) =>
      setTimeout(() => {
        calls += 1;
        r(7);
      }, 20)
    );
  const [a, b] = await Promise.all([f.run('k', slow), f.run('k', slow)]);
  assert.equal(calls, 1);
  assert.equal(a + b, 14);
});

test('withTimeout rejects slow work', async () => {
  await assert.rejects(withTimeout(new Promise(() => undefined), 10), /timed out/);
});

test('normalizeVariation cycles through a bounded set', () => {
  assert.equal(normalizeVariation(0), 0);
  assert.equal(normalizeVariation(1), 1);
  assert.equal(normalizeVariation(5), 1);
  assert.equal(normalizeVariation(7.9), 3);
  assert.equal(normalizeVariation('x'), 0);
});
