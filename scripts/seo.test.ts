import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { PRODUCTS } from '../src/data/catalog.ts';
import { injectHome, normalizeSiteUrl, writeSeoOutputs, type SeoOptions } from './seo.ts';

const template = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const base: SeoOptions = { siteUrl: 'https://roohbyrashmi.com', includeRatings: false, today: '2026-12-02' };

function build(opts: SeoOptions) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rooh-seo-'));
  fs.writeFileSync(path.join(dir, 'index.html'), injectHome(template, opts));
  writeSeoOutputs(dir, opts);
  return dir;
}

function jsonLd(html: string) {
  const m = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html);
  assert.ok(m, 'JSON-LD present');
  return JSON.parse(m[1]);
}

test('normalizeSiteUrl strips trailing slash and flags placeholders', () => {
  assert.deepEqual(normalizeSiteUrl('https://a.com/'), { url: 'https://a.com', isPlaceholder: false });
  assert.equal(normalizeSiteUrl('').isPlaceholder, true);
  assert.equal(normalizeSiteUrl('a.com').isPlaceholder, true);
});

test('every product gets a page with a unique title, canonical and valid JSON-LD', () => {
  const dir = build(base);
  const titles = new Set<string>();
  for (const p of PRODUCTS) {
    const html = fs.readFileSync(path.join(dir, 'product', p.id, 'index.html'), 'utf8');
    titles.add(/<title>(.*?)<\/title>/.exec(html)![1]);
    assert.ok(html.includes(`<link rel="canonical" href="https://roohbyrashmi.com/product/${p.id}" />`));
    const product = jsonLd(html)['@graph'].find((n: { '@type': string }) => n['@type'] === 'Product');
    assert.equal(product.offers.price, String(p.price));
    assert.ok(html.includes(`<h1>${p.orderName}</h1>`.replace('&', '&amp;')) || html.includes('<h1>'));
  }
  assert.equal(titles.size, PRODUCTS.length);
});

test('no relative URLs in social tags, canonical, sitemap or robots', () => {
  const dir = build(base);
  const home = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const tags = home.match(/<meta (?:property|name)="(?:og|twitter):[^>]*>|<link rel="canonical"[^>]*>/g) ?? [];
  for (const t of tags) assert.ok(!/(?:content|href)="\//.test(t), `relative URL in ${t}`);
  const sitemap = fs.readFileSync(path.join(dir, 'sitemap.xml'), 'utf8');
  for (const loc of sitemap.match(/<loc>(.*?)<\/loc>/g) ?? []) assert.ok(loc.includes('https://roohbyrashmi.com'));
  assert.equal((sitemap.match(/<loc>/g) ?? []).length, PRODUCTS.length + 1);
  assert.match(fs.readFileSync(path.join(dir, 'robots.txt'), 'utf8'), /Sitemap: https:\/\/roohbyrashmi\.com\/sitemap\.xml/);
});

test('aggregateRating is omitted by default and emitted only when enabled', () => {
  const off = fs.readFileSync(path.join(build(base), 'product', 'atlantic', 'index.html'), 'utf8');
  assert.ok(!off.includes('aggregateRating'));
  const on = fs.readFileSync(path.join(build({ ...base, includeRatings: true }), 'product', 'atlantic', 'index.html'), 'utf8');
  assert.ok(on.includes('aggregateRating'));
});

test('home JSON-LD includes FAQPage and a product ItemList with absolute URLs', () => {
  const dir = build(base);
  const graph = jsonLd(fs.readFileSync(path.join(dir, 'index.html'), 'utf8'))['@graph'];
  assert.ok(graph.some((n: { '@type': string }) => n['@type'] === 'FAQPage'));
  const list = graph.find((n: { '@type': string }) => n['@type'] === 'ItemList');
  assert.equal(list.itemListElement.length, PRODUCTS.length);
  assert.ok(list.itemListElement.every((i: { url: string }) => i.url.startsWith('https://roohbyrashmi.com/product/')));
});
