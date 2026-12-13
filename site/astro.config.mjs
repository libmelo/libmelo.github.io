import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import math from 'remark-math';
import katex from 'rehype-katex';
export default defineConfig({
  site: 'https://libmelo.github.io',
  integrations: [sitemap()],
  markdown: {remarkPlugins:[math], rehypePlugins:[katex], shikiConfig:{theme:'github-light'}}
});
