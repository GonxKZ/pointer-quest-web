import type { LessonEntry } from '../types';

const lesson010: LessonEntry = {
  id: 10,
  title: {
    es: 'std::unique_ptr: propiedad única',
    en: 'std::unique_ptr: sole ownership',
  },
  description: {
    es: 'Domina el puntero inteligente más simple. RAII automático y move semantics.',
    en: 'Learn the simplest smart pointer. Automatic RAII and move semantics.',
  },
  topic: 'unique-ptr',
  difficulty: 'beginner',
  minutes: 25,
  languages: ['es'],
  related: [],
  underReview: true,
};

export default lesson010;
