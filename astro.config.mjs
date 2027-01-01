import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import sitemap from '@astrojs/sitemap';
import remarkMath from 'remark-math';
import remarkCjkFriendly from 'remark-cjk-friendly';
import rehypeKatex from 'rehype-katex';
import remarkLatexMath from './src/lib/latex-math.mjs';

// GitHub에서 빌드할 때는 저장소 주인의 아이디로 주소가 자동으로 정해진다.
const owner = (process.env.GITHUB_REPOSITORY_OWNER ?? 'example').toLowerCase();

export default defineConfig({
  site: `https://${owner}.github.io`,
  // 메뉴를 누르면 바로 뜨도록 페이지를 미리 받아 둔다.
  prefetch: { prefetchAll: true },
  trailingSlash: 'always',
  integrations: [sitemap()],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkLatexMath, remarkMath, remarkCjkFriendly],
      rehypePlugins: [rehypeKatex],
    }),
    shikiConfig: { theme: 'github-light' },
  },
});
