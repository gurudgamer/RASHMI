import type { Product } from '../data/catalog';
import {
  HOME_DESCRIPTION,
  HOME_IMAGE_PATH,
  HOME_OG_DESCRIPTION,
  HOME_TITLE,
  productDescription,
  productTitle,
} from './seoText';

const PRODUCT_PATH = /^\/product\/([a-z0-9-]+)\/?$/;

export function productIdFromPath(pathname: string): string | null {
  const match = PRODUCT_PATH.exec(pathname);
  return match ? match[1] : null;
}

export function productPath(product: Pick<Product, 'id'>): string {
  return `/product/${product.id}`;
}

function setTag(selector: string, create: () => HTMLElement, attr: string, value: string) {
  let el = document.head.querySelector<HTMLElement>(selector);
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
}

function meta(attrName: 'name' | 'property', key: string, value: string) {
  setTag(
    `meta[${attrName}="${key}"]`,
    () => {
      const el = document.createElement('meta');
      el.setAttribute(attrName, key);
      return el;
    },
    'content',
    value
  );
}

function applyMeta(input: {
  title: string;
  description: string;
  ogDescription: string;
  path: string;
  image: string;
  ogType: 'website' | 'product';
}) {
  const origin = window.location.origin;
  const url = `${origin}${input.path}`;
  document.title = input.title;
  meta('name', 'description', input.description);
  setTag(
    'link[rel="canonical"]',
    () => {
      const el = document.createElement('link');
      el.setAttribute('rel', 'canonical');
      return el;
    },
    'href',
    url
  );
  meta('property', 'og:type', input.ogType);
  meta('property', 'og:url', url);
  meta('property', 'og:title', input.title);
  meta('property', 'og:description', input.ogDescription);
  meta('property', 'og:image', input.image.startsWith('http') ? input.image : `${origin}${input.image}`);
  meta('name', 'twitter:title', input.title);
  meta('name', 'twitter:description', input.ogDescription);
  meta('name', 'twitter:image', input.image.startsWith('http') ? input.image : `${origin}${input.image}`);
}

export function applyProductMeta(product: Product) {
  applyMeta({
    title: productTitle(product),
    description: productDescription(product),
    ogDescription: productDescription(product),
    path: productPath(product),
    image: product.image,
    ogType: 'product',
  });
}

export function applyHomeMeta() {
  applyMeta({
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    ogDescription: HOME_OG_DESCRIPTION,
    path: '/',
    image: HOME_IMAGE_PATH,
    ogType: 'website',
  });
}
