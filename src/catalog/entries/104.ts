import type { LessonEntry } from '../types';

const lesson104: LessonEntry = {
  id: 104,
  title: {
    es: 'Dominio de la alineación de memoria',
    en: 'Memory alignment mastery',
  },
  description: {
    es: 'Alineación natural, alignas y SIMD, cómo dar a cada hilo su propia línea de caché y qué cambia de una plataforma a otra.',
    en: 'Natural alignment, alignas and SIMD, how to give each thread its own cache line, and what changes from one platform to another.',
  },
  topic: 'low-level',
  difficulty: 'expert',
  minutes: 30,
  languages: ['es', 'en'],
  related: [29],
  underReview: true,
};

export default lesson104;
