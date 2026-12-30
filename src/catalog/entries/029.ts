import type { LessonEntry } from '../types';

const lesson029: LessonEntry = {
  id: 29,
  title: {
    es: 'Alineación de memoria',
    en: 'Memory alignment',
  },
  description: {
    es: 'Por qué una estructura ocupa más que la suma de sus campos. El relleno, alignas, std::align y las líneas de caché que se disputan dos hilos.',
    en: 'Why a struct takes more room than the sum of its fields. Padding, alignas, std::align, and the cache lines that two threads fight over.',
  },
  topic: 'low-level',
  difficulty: 'intermediate',
  minutes: 25,
  languages: ['en'],
  related: [104],
  underReview: true,
};

export default lesson029;
