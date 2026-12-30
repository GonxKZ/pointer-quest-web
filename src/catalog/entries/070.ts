import type { LessonEntry } from '../types';

const lesson070: LessonEntry = {
  id: 70,
  title: {
    es: 'Patrones avanzados de memoria',
    en: 'Advanced memory patterns',
  },
  description: {
    es: 'Asignadores de pila, de pool, en anillo y buddy, reciclaje de objetos y formas de ahorrar espacio empaquetando bits o con un diccionario.',
    en: 'Stack, pool, ring and buddy allocators, object recycling, and ways to save space by packing bits or with a dictionary.',
  },
  topic: 'low-level',
  difficulty: 'advanced',
  minutes: 35,
  languages: ['es', 'en'],
  related: [78, 84, 92, 94, 100, 110],
  underReview: true,
};

export default lesson070;
