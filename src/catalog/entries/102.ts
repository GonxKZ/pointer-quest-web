import type { LessonEntry } from '../types';

const lesson102: LessonEntry = {
  id: 102,
  title: {
    es: 'Capturas de lambda avanzadas con punteros',
    en: 'Advanced lambda captures with pointers',
  },
  description: {
    es: 'Mete un unique_ptr dentro de una lambda moviéndolo en la captura, y prepara callbacks perezosos, con caché o seguros entre hilos.',
    en: 'Put a unique_ptr inside a lambda by moving it in the capture, and prepare callbacks that are lazy, cached or safe across threads.',
  },
  topic: 'modern-cpp',
  difficulty: 'expert',
  minutes: 35,
  languages: ['es', 'en'],
  related: [],
  underReview: true,
};

export default lesson102;
