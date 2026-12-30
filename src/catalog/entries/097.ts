import type { LessonEntry } from '../types';

const lesson097: LessonEntry = {
  id: 97,
  title: {
    es: 'Técnicas de punteros entre hilos',
    en: 'Thread-safe pointer techniques',
  },
  description: {
    es: 'Cuándo puede un hilo liberar lo que otro quizá esté leyendo: contadores atómicos, hazard pointers, RCU y creación perezosa.',
    en: 'When one thread may free what another might still be reading: atomic counters, hazard pointers, RCU and lazy creation.',
  },
  topic: 'concurrency',
  difficulty: 'expert',
  minutes: 45,
  languages: ['es', 'en'],
  related: [98, 99, 103, 114],
  underReview: true,
};

export default lesson097;
