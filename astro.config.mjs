import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const isProdIndexable = process.env.PUBLIC_INDEXABLE === 'true';
const outDir = process.env.ASTRO_OUT_DIR || (isProdIndexable ? './dist-prod' : './dist');

export default defineConfig({
  site: 'https://jiasuqituijian.wiki',
  trailingSlash: 'always',
  output: 'static',
  outDir,
  build: {
    format: 'directory',
  },
  integrations: [
    sitemap({
      filter: (page) => {
        const excluded = ['/404/', '/search/'];
        return !excluded.some((ex) => page.endsWith(ex));
      },
      serialize(item) {
        return {
          ...item,
          lastmod: '2026-12-19',
        };
      },
    }),
  ],
});
