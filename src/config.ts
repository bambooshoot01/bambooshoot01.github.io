export const SITE = {
  title: 'Drey',
  description: 'bambooshoot01 님의 블로그',
  motto: ['A squirrel', 'builds its nest', 'one twig', 'at a time.'],
  editor: 'https://app.pagescms.org/github/bambooshoot01/bambooshoot01.github.io',
};

export const CATEGORIES = {
  study: { name: 'Study' },
  papers: { name: 'Papers' },
  english: { name: 'English' },
  etc: { name: 'Etc' },
} as const;

export type Category = keyof typeof CATEGORIES;
