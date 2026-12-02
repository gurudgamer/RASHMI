/**
 * Post-build sanity check:  npm run build && npm run check:seo
 * Fails (exit 1) if the deployable output would ship broken SEO.
 * Use --allow-placeholder to skip the SITE_URL check (e.g. local builds).
 */
import fs from 'node:fs';
import path from 'node:path';
import { PRODUCTS } from '../src/data/catalog.ts';

const dist = path.resolve(process.argv.find((a) => !a.startsWith('-') && a !== process.argv[0] && a !== process.argv[1]) ?? 'dist');
const allowPlaceholder = process.argv.includes('--allow-placeholder');
const problems: string[] = [];
const read = (p: string) => (fs.existsSync(path.join(dist, p)) ? fs.readFileSync(path.join(dist, p), 'utf8') : '');

const home = read('index.html');
if (!home) problems.push('dist/index.html missing (run the build first)');
if (!allowPlaceholder && home.includes('https://example.com')) {
  problems.push('SITE_URL was not set: URLs still point at https://example.com');
}
for (const tag of home.match(/<meta (?:property|name)="(?:og|twitter):(?:image|url)"[^>]*>|<link rel="canonical"[^>]*>/g) ?? []) {
  if (/(?:content|href)="\//.test(tag)) problems.push(`relative URL in head tag: ${tag}`);
}
if (!home.includes('<h1')) problems.push('home page has no <h1> in the static HTML (prerender shell missing)');

for (const p of PRODUCTS) {
  const html = read(`product/${p.id}/index.html`);
  if (!html) problems.push(`missing product page: /product/${p.id}`);
  else if (!html.includes(`/product/${p.id}"`)) problems.push(`canonical missing for ${p.id}`);
}
const sitemap = read('sitemap.xml');
if (!sitemap) problems.push('sitemap.xml missing');
if (/<loc>\//.test(sitemap)) problems.push('sitemap.xml contains relative URLs');
const robots = read('robots.txt');
if (!/^Sitemap: https?:\/\//m.test(robots)) problems.push('robots.txt Sitemap line must be an absolute URL');
for (const stray of ['assets/aistudio']) {
  if (fs.existsSync(path.join(dist, stray))) problems.push(`stray folder shipped: ${stray}`);
}

if (problems.length) {
  console.error(`SEO check failed:\n - ${problems.join('\n - ')}`);
  process.exit(1);
}
console.log(`SEO check passed (${PRODUCTS.length} product pages, sitemap, robots).`);
