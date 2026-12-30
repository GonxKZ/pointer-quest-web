import type { LessonEntry } from '../types';

const lesson067: LessonEntry = {
  id: 67,
  title: {
    es: 'Análisis de aliasing de memoria',
    en: 'Memory aliasing analysis',
  },
  description: {
    es: 'Si dos punteros pueden mirar lo mismo, el compilador tiene que volver a leer la memoria. Mira cómo lo decide, qué promete restrict y cuándo puede vectorizar un bucle.',
    en: 'If two pointers may look at the same thing, the compiler has to read memory again. See how it decides, what restrict promises and when it can vectorize a loop.',
  },
  topic: 'lifetime',
  difficulty: 'advanced',
  minutes: 32,
  languages: ['es', 'en'],
  related: [61, 62, 66, 105],
  underReview: true,
};

export default lesson067;
