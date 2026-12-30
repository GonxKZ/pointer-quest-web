import type { LessonEntry } from '../types';

const lesson063: LessonEntry = {
  id: 63,
  title: {
    es: 'std::launder: un puntero al objeto nuevo',
    en: 'std::launder: a pointer to the new object',
  },
  description: {
    es: 'Si construyes un objeto donde antes había otro, a veces el puntero antiguo no sirve para usar el nuevo. Aprende cuándo hace falta std::launder y cuándo no.',
    en: 'If you build an object where another one used to be, sometimes the old pointer cannot be used to reach the new one. Learn when you need std::launder and when you do not.',
  },
  topic: 'lifetime',
  difficulty: 'advanced',
  minutes: 25,
  languages: ['es', 'en'],
  related: [68],
  underReview: true,
};

export default lesson063;
