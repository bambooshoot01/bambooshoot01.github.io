import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE } from '../config';
import { dateOf, getPosts, titleOf, urlOf } from '../lib/posts';

export async function GET(context: APIContext) {
  return rss({
    title: SITE.title,
    description: SITE.description,
    site: context.site!,
    items: (await getPosts()).map((p) => ({
      title: titleOf(p),
      description: p.data.description || p.data.pairs[0]?.sentence,
      pubDate: dateOf(p),
      link: urlOf(p),
    })),
  });
}
