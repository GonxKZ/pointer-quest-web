import type { LessonEntry } from '../types';

const lesson114: LessonEntry = {
  id: 114,
  title: {
    es: 'Patrones de concurrencia avanzados',
    en: 'Advanced concurrency patterns',
  },
  description: {
    es: 'Hazard pointers, RCU y órdenes de memoria en estructuras que varios hilos usan a la vez, y algoritmos en los que ningún hilo espera a otro.',
    en: 'Hazard pointers, RCU and memory orders in structures that several threads use at once, and algorithms in which no thread waits for another.',
  },
  topic: 'concurrency',
  difficulty: 'expert',
  minutes: 35,
  languages: ['es', 'en'],
  related: [97, 98, 99, 103],
  underReview: true,
};

export default lesson114;
