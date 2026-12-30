import type { LessonEntry } from '../types';

const lesson085: LessonEntry = {
  id: 85,
  title: {
    es: 'Patrones de smart handles',
    en: 'Smart handle patterns',
  },
  description: {
    es: 'Handles que cuentan referencias, que observan sin poseer, que forman jerarquías o que avisan cuando cambian, también entre hilos.',
    en: 'Handles that count references, that watch without owning, that form hierarchies or that tell you when they change, across threads too.',
  },
  topic: 'ownership',
  difficulty: 'expert',
  minutes: 30,
  languages: ['es', 'en'],
  related: [95],
  underReview: true,
};

export default lesson085;
