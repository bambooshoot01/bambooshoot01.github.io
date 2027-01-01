export const SITE = {
  title: 'Drey',
  description: 'bambooshoot01 님의 블로그',
  motto: ['A squirrel', 'builds its nest', 'one twig', 'at a time.'],
  editor: 'https://app.pagescms.org/github/bambooshoot01/bambooshoot01.github.io',
};

export const CATEGORIES = {
  study: { name: 'Study', about: 'Notes on deep learning' },
  papers: { name: 'Papers', about: 'Papers I read, taken apart' },
  english: { name: 'English', about: 'Learning English one sentence at a time' },
  etc: { name: 'Etc', about: 'Music, animals, cafes, and the rest' },
} as const;

export type Category = keyof typeof CATEGORIES;
