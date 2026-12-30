import type { LessonEntry } from '../types';

const lesson071: LessonEntry = {
  id: 71,
  title: {
    es: 'Patrones avanzados de std::weak_ptr',
    en: 'Advanced std::weak_ptr patterns',
  },
  description: {
    es: 'Árboles que enlazan con su padre, observadores y cachés que no retienen lo que guardan, también cuando trabajan varios hilos.',
    en: 'Trees that link back to the parent, observers, and caches that do not hold on to what they store, also when several threads are at work.',
  },
  topic: 'shared-ptr',
  difficulty: 'advanced',
  minutes: 30,
  languages: ['es', 'en'],
  related: [15, 16, 37],
  underReview: true,
};

export default lesson071;
