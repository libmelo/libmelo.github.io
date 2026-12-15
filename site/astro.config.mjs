import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import sitemap from '@astrojs/sitemap';
import math from 'remark-math';
import katex from 'rehype-katex';

export default defineConfig({
  site: 'https://libmelo.github.io',
  integrations: [sitemap({filter: url => !/\/404(?:\.html|\/)?$/.test(new URL(url).pathname)})],
  markdown: {
    processor: unified({
      remarkPlugins: [math],
      rehypePlugins: [katex],
      remarkRehype: {footnoteLabel: '注释', footnoteBackLabel: '返回正文'}
    }),
    syntaxHighlight: {type: 'shiki', excludeLangs: ['mermaid']},
    shikiConfig: {themes: {light: 'github-light', dark: 'github-dark'}}
  }
});
