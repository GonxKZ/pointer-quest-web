import type { LessonEntry } from '../types';

const lesson005: LessonEntry = {
  id: 5,
  title: {
    es: 'Double delete: el error fatal',
    en: 'Double delete: the fatal error',
  },
  description: {
    es: 'Aprende a evitar el double delete, que puede corromper el heap y causar crashes catastróficos.',
    en: 'Learn to avoid the double delete, which can corrupt the heap and cause catastrophic crashes.',
  },
  topic: 'basics',
  difficulty: 'beginner',
  minutes: 25,
  languages: ['es'],
  related: [],
  underReview: true,
};

export default lesson005;
