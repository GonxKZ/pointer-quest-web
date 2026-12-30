import type { LessonEntry } from '../types';

const lesson066: LessonEntry = {
  id: 66,
  title: {
    es: 'Type punning sin riesgos',
    en: 'Safe type punning',
  },
  description: {
    es: 'Leer los bytes de un tipo como si fueran de otro: qué formas están permitidas, cuáles no, y qué hace el orden de los bytes cuando llega un paquete de red.',
    en: 'Reading the bytes of one type as if they were another: which ways are allowed, which are not, and what byte order does when a network packet arrives.',
  },
  topic: 'lifetime',
  difficulty: 'advanced',
  minutes: 26,
  languages: ['es', 'en'],
  related: [61, 62, 67, 105],
  underReview: true,
};

export default lesson066;
