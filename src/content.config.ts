import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// 글쓰기 화면에서 비워 둔 칸은 빈 문자열이나 null로 저장될 수 있다.
// 그런 값은 없는 것으로 취급해서, 빈칸 하나 때문에 배포가 실패하지 않게 한다.
const blankToUndefined = (v: unknown) =>
  v == null || (typeof v === 'string' && v.trim() === '') ? undefined : v;
const optional = <T extends z.ZodType>(schema: T) => z.preprocess(blankToUndefined, schema.optional());
const text = z.preprocess(blankToUndefined, z.string().default(''));

const posts = defineCollection({
  loader: glob({ pattern: '{study,papers,english,etc}/**/*.md', base: './src/content/posts' }),
  schema: ({ image }) =>
    z.object({
      title: z.preprocess(blankToUndefined, z.coerce.string().default('')),
      date: optional(z.coerce.date()),
      description: text,
      draft: z.preprocess((v) => v ?? false, z.boolean()),
      // 논문 글에서 사용
      paper: optional(
        z.object({ title: text, authors: text, venue: text, url: text }).transform((p) => (p.title || p.url ? p : undefined)),
      ),
      // 영어 글에서 사용: 문장과 해석의 짝
      pairs: z.preprocess(
        (v) => (Array.isArray(v) ? v.filter(Boolean) : []),
        z.array(z.object({ sentence: text, meaning: text })).transform((ps) => ps.filter((p) => p.sentence || p.meaning)),
      ),
      // 기타 글의 대표 사진
      cover: optional(image()),
      coverAlt: text,
    }),
});

export const collections = { posts };
