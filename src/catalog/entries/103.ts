import type { LessonEntry } from '../types';

const lesson103: LessonEntry = {
  id: 103,
  title: {
    es: 'Museo del comportamiento indefinido',
    en: 'The undefined behavior museum',
  },
  description: {
    es: 'Una sala para cada error: punteros nulos, memoria liberada, alineación, iteradores que ya no valen y carreras de datos, con las herramientas que los encuentran.',
    en: 'One room for each mistake: null pointers, freed memory, alignment, iterators that are no longer valid and data races, with the tools that find them.',
  },
  topic: 'lifetime',
  difficulty: 'expert',
  minutes: 40,
  languages: ['es', 'en'],
  related: [97, 98, 99, 114],
  underReview: true,
};

export default lesson103;
