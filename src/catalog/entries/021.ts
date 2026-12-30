import type { LessonEntry } from '../types';

const lesson021: LessonEntry = {
  id: 21,
  title: {
    es: 'const en profundidad',
    en: 'Deep const correctness',
  },
  description: {
    es: 'Un const unique_ptr<T> no protege el objeto al que apunta. Distínguelo de unique_ptr<const T> y aprende a escribir clases que sí propagan const.',
    en: 'A const unique_ptr<T> does not protect the object it points at. Tell it apart from unique_ptr<const T>, and learn to write classes that do propagate const.',
  },
  topic: 'basics',
  difficulty: 'intermediate',
  minutes: 25,
  languages: ['es'],
  related: [],
  underReview: true,
};

export default lesson021;
