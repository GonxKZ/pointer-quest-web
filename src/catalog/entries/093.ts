import type { LessonEntry } from '../types';

const lesson093: LessonEntry = {
  id: 93,
  title: {
    es: 'Pimpl avanzado',
    en: 'Advanced Pimpl idiom',
  },
  description: {
    es: 'Variantes de Pimpl: como plantilla, sin pedir memoria al heap, movible y segura ante excepciones, y el d-pointer con el que Qt mantiene estable su ABI.',
    en: 'Variants of Pimpl: as a template, without asking the heap for memory, movable and exception-safe, and the d-pointer that Qt uses to keep its ABI stable.',
  },
  topic: 'patterns',
  difficulty: 'expert',
  minutes: 30,
  languages: ['es', 'en'],
  related: [46, 94],
  underReview: true,
};

export default lesson093;
