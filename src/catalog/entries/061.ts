import type { LessonEntry } from '../types';

const lesson061: LessonEntry = {
  id: 61,
  title: {
    es: 'Reglas de strict aliasing',
    en: 'Strict aliasing rules',
  },
  description: {
    es: 'El compilador supone que dos punteros de tipos distintos no miran el mismo objeto. Aprende qué rompe esa regla y cómo leer los bytes sin romperla, con memcpy o std::bit_cast.',
    en: 'The compiler assumes that two pointers of different types do not look at the same object. Learn what breaks that rule and how to read the bytes without breaking it, with memcpy or std::bit_cast.',
  },
  topic: 'lifetime',
  difficulty: 'advanced',
  minutes: 25,
  languages: ['es', 'en'],
  related: [62, 66, 67, 105],
  underReview: true,
};

export default lesson061;
