import type { LessonEntry } from '../types';

const lesson064: LessonEntry = {
  id: 64,
  title: {
    es: 'Fundamentos de placement new',
    en: 'Placement new fundamentals',
  },
  description: {
    es: 'Separa las dos mitades de new: conseguir la memoria y construir el objeto. Con arrays, un pool sencillo y los errores más habituales.',
    en: 'Pull apart the two halves of new: getting the memory and building the object. With arrays, a simple pool and the most common mistakes.',
  },
  topic: 'low-level',
  difficulty: 'advanced',
  minutes: 30,
  languages: ['es', 'en'],
  related: [30, 65],
  underReview: true,
};

export default lesson064;
