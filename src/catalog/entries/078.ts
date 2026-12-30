import type { LessonEntry } from '../types';

const lesson078: LessonEntry = {
  id: 78,
  title: {
    es: 'Arenas de memoria',
    en: 'Memory arenas',
  },
  description: {
    es: 'Pide un bloque grande, reparte trozos avanzando un puntero y libéralo todo de una vez. Con arenas lineales, de pila, de pool y en anillo.',
    en: 'Ask for one large block, hand out pieces by moving a pointer and free everything at once. With linear, stack, pool and ring arenas.',
  },
  topic: 'low-level',
  difficulty: 'advanced',
  minutes: 30,
  languages: ['es', 'en'],
  related: [70, 84, 92, 94, 100, 110],
  underReview: true,
};

export default lesson078;
