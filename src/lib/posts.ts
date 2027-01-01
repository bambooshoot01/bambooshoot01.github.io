import { getCollection, type CollectionEntry } from 'astro:content';
import type { Category } from '../config';

export type Post = CollectionEntry<'posts'>;

/** 목록 한 쪽에 들어가는 글 수. */
export const PAGE_SIZE = 6;

/** 최신순. 초안은 로컬 개발 서버에서만 보인다. */
export async function getPosts() {
  const posts = await getCollection('posts', ({ data }) => import.meta.env.DEV || !data.draft);
  posts.sort((a, b) => writtenAt(b) - writtenAt(a) || b.id.localeCompare(a.id));
  return mergeEnglishByDay(posts);
}

/** 같은 날 쓴 영어 문장은 쓴 순서대로 한 글에 쌓는다. 주소는 /english/2027-01-01/ 꼴이다. */
function mergeEnglishByDay(posts: Post[]) {
  const days = new Map<string, Post>();
  return posts.flatMap((post) => {
    if (categoryOf(post) !== 'english') return [post];
    const date = dateOf(post);
    const id = `english/${date.toISOString().slice(0, 10)}`;
    const day = days.get(id);
    if (day) {
      // posts는 최신순이므로 뒤에 나온 글이 더 먼저 쓴 글이다.
      day.data.pairs.unshift(...post.data.pairs);
      return [];
    }
    const merged: Post = { ...post, id, data: { ...post.data, title: '', date, pairs: [...post.data.pairs] } };
    days.set(id, merged);
    return [merged];
  });
}

/** 글을 쓴 시각. 날짜가 비어 있으면 파일 이름의 작성 시각(UTC)을 쓴다. */
function writtenAt(post: Post) {
  if (post.data.date) return post.data.date.valueOf();
  const m = post.id.match(/(\d{4})(\d\d)(\d\d)-(\d\d)(\d\d)(\d\d)$/);
  if (!m) throw new Error(`날짜를 알 수 없는 글입니다: ${post.id}`);
  return Date.parse(`${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}Z`);
}

/** 글을 쓴 한국 날짜. */
export const dateOf = (post: Post) => new Date(new Date(writtenAt(post) + 9 * 3600_000).toISOString().slice(0, 10));

export const titleOf = (post: Post) =>
  categoryOf(post) === 'english'
    ? dateOf(post).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' })
    : post.data.title || '제목 없음';
export const labelOf = (post: Post) => {
  const count = post.data.pairs.length;
  return categoryOf(post) === 'english' ? `${count} ${count === 1 ? 'sentence' : 'sentences'}` : titleOf(post);
};
export const categoryOf = (post: Post) => post.id.split('/')[0] as Category;
export const urlOf = (post: Post) => `/${post.id}/`;
export const formatDate = (d: Date) => d.toISOString().slice(0, 10).replaceAll('-', '.');
