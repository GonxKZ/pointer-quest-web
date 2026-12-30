import type { LessonEntry } from '../types';

const lesson100: LessonEntry = {
  id: 100,
  title: {
    es: 'Patrones avanzados de punteros',
    en: 'Advanced pointer patterns',
  },
  description: {
    es: 'Contenedores intrusivos, asignadores propios y los patrones Observer, Command, Strategy y Factory con punteros inteligentes, pensando en la caché.',
    en: 'Intrusive containers, custom allocators, and the Observer, Command, Strategy and Factory patterns with smart pointers, with the cache in mind.',
  },
  topic: 'patterns',
  difficulty: 'expert',
  minutes: 35,
  languages: ['es', 'en'],
  related: [70, 78, 84, 92, 94, 101, 110],
  underReview: true,
};

export default lesson100;
