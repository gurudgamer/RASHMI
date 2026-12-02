/**
 * SEO strings shared by the build-time generator (scripts/seo.ts) and the browser
 * (src/lib/seoClient.ts) so server-rendered and client-updated tags always match.
 */
import type { Product } from '../data/catalog';

export const BRAND_NAME = 'Rooh by Rashmi';
export const HOME_TITLE = 'Rooh by Rashmi – Luxury Non-Alcoholic Attar & Fragrances';
export const HOME_DESCRIPTION =
  'Shop luxury non-alcoholic attars by Rooh by Rashmi—Rose Oudh, White Oudh, Tobacco Musk, essential oils & car perfumes. Order on WhatsApp.';
export const HOME_OG_DESCRIPTION =
  'Khushboo Jo Dil Chhoo Le. Concentrated non-alcoholic attars, essential oils, car perfumes and botanical sprays—order directly on WhatsApp.';
export const HOME_IMAGE_PATH = '/images/hero-collection.jpg';

export function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[.,;:\s]+$/, '')}…`;
}

export function productTitle(product: Product): string {
  const vol = product.volume ? ` (${product.volume})` : '';
  return product.category === 'attar'
    ? `${product.name}${vol} – ${product.family} Non-Alcoholic Perfume Oil | ${BRAND_NAME}`
    : `${product.name}${vol} | ${BRAND_NAME}`;
}

export function productDescription(product: Product): string {
  return truncate(`${product.description} ₹${product.price} · Order directly on WhatsApp.`, 158);
}
