import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv, type Plugin} from 'vite';
import {
  injectHome,
  normalizeSiteUrl,
  writeSeoOutputs,
  type SeoOptions,
} from './scripts/seo';

/**
 * Injects absolute-URL SEO tags + a crawlable shell into index.html, and after the build
 * writes /product/<id>/index.html, sitemap.xml and robots.txt into dist/.
 */
function roohSeo(opts: SeoOptions, isPlaceholderUrl: boolean): Plugin {
  let outDir = 'dist';
  let isBuild = false;
  return {
    name: 'rooh-seo',
    configResolved(config) {
      isBuild = config.command === 'build';
      outDir = path.resolve(config.root, config.build.outDir);
      if (isBuild && isPlaceholderUrl) {
        config.logger.warn(
          '\n[rooh-seo] SITE_URL is not set, so canonical/sitemap/og URLs use https://example.com.\n' +
            '           Build with e.g. SITE_URL=https://yourdomain.com before deploying.\n'
        );
      }
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return injectHome(html, opts);
      },
    },
    closeBundle() {
      if (!isBuild) return;
      const written = writeSeoOutputs(outDir, opts);
      // eslint-disable-next-line no-console
      console.log(`[rooh-seo] wrote ${written.length} SEO files (${opts.siteUrl})`);
    },
  };
}

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, process.cwd(), '');
  const {url, isPlaceholder} = normalizeSiteUrl(
    env.SITE_URL || env.VITE_SITE_URL || (mode === 'production' ? '' : 'http://localhost:3000')
  );
  const seo: SeoOptions = {
    siteUrl: url,
    // Only emit star ratings in schema once they come from real, verifiable customer reviews.
    includeRatings: env.SCHEMA_INCLUDE_RATINGS === 'true',
    today: new Date().toISOString().slice(0, 10),
  };

  return {
    plugins: [react(), tailwindcss(), roohSeo(seo, isPlaceholder)],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
