// 사용법: npm run new <종류> "제목" [영문-주소]
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';

const kinds = { 공부: 'study', 논문: 'papers', 영어: 'english', 기타: 'etc' };
const [kind, title, slugArg] = process.argv.slice(2);
const category = kinds[kind] ?? (Object.values(kinds).includes(kind) ? kind : undefined);

if (!category || !title) {
  console.error('사용법: npm run new <공부|논문|영어|기타> "제목" [영문-주소]');
  process.exit(1);
}

const now = new Date();
const pad = (n) => String(n).padStart(2, '0');
const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
const slug = (slugArg ?? title).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || date;

const extra = {
  study: '',
  papers: 'paper:\n  title: ""\n  authors: ""\n  venue: ""\n  # url: https://arxiv.org/abs/\n',
  english: 'pairs:\n  - sentence: ""\n    meaning: ""\n',
  etc: '# cover: ./사진.jpg\n# coverAlt: 사진 설명\n',
}[category];
const body = {
  study: '## 핵심 요약\n\n## 유도와 이해\n\n$$\n\n$$\n\n## 고찰\n',
  papers: '## 한 문단 요약\n\n## 핵심 수식\n\n$$\n\n$$\n\n## 내가 이해한 방식\n\n## 더 생각해 볼 것\n',
  english: '',
  etc: '',
}[category];

const dir = new URL(`../src/content/posts/${category}/`, import.meta.url);
const file = new URL(`${encodeURIComponent(slug)}.md`, dir);
if (existsSync(file)) {
  console.error(`이미 있는 글입니다: ${category}/${slug}.md`);
  process.exit(1);
}
mkdirSync(dir, { recursive: true });
writeFileSync(
  file,
  `---\ntitle: ${JSON.stringify(title)}\ndate: ${date}\ndescription: ""\ndraft: true # 공개할 때 이 줄을 지운다\n${extra}---\n\n${body}`,
);
console.log(`만들었습니다: src/content/posts/${category}/${slug}.md`);
