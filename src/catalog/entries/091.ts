import type { LessonEntry } from '../types';

const lesson091: LessonEntry = {
  id: 91,
  title: {
    es: 'Punteros etiquetados',
    en: 'Tagged pointers',
  },
  description: {
    es: 'Los bits bajos de un puntero alineado son siempre cero. Guarda ahí un dato, como la marca de un recolector de basura, y quítalo antes de usar el puntero.',
    en: 'The low bits of an aligned pointer are always zero. Store something there, such as a garbage collector mark, and remove it before you use the pointer.',
  },
  topic: 'low-level',
  difficulty: 'expert',
  minutes: 35,
  languages: ['es', 'en'],
  related: [],
  underReview: true,
};

export default lesson091;
