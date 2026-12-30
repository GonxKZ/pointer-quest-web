import type { LessonEntry } from '../types';

const lesson092: LessonEntry = {
  id: 92,
  title: {
    es: 'Compresión de punteros',
    en: 'Pointer compression',
  },
  description: {
    es: 'Guarda un desplazamiento de 32 bits en lugar de un puntero de 64, como hace V8. Qué se ahorra, qué límite pone y qué trabajo añade cada acceso.',
    en: 'Store a 32-bit offset instead of a 64-bit pointer, as V8 does. What you save, what limit it brings and what work each access adds.',
  },
  topic: 'low-level',
  difficulty: 'expert',
  minutes: 38,
  languages: ['es', 'en'],
  related: [70, 78, 84, 94, 100, 110],
  underReview: true,
};

export default lesson092;
