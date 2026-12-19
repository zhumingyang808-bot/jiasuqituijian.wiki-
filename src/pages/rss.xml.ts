import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';
import { SITE } from '../data/site';

export async function GET(context: APIContext) {
  const articles = (await getCollection('articles')).sort((a, b) =>
    b.data.updatedAt.localeCompare(a.data.updatedAt)
  );

  return rss({
    title: `${SITE.name} - 深度评测与网络加速知识`,
    description: SITE.description,
    site: context.site || SITE.url,
    items: articles.map((post) => ({
      title: post.data.title,
      pubDate: new Date(post.data.publishedAt),
      description: post.data.description,
      link: `/articles/${post.id}/`,
    })),
    customData: '<language>zh-cn</language>',
  });
}
