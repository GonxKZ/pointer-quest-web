import type { LessonEntry } from '../types';

const lesson016: LessonEntry = {
  id: 16,
  title: {
    es: 'std::weak_ptr: observar sin poseer',
    en: 'std::weak_ptr: watching without owning',
  },
  description: {
    es: 'Mira un objeto compartido sin alargar su vida. Con lock() compruebas si sigue ahí antes de usarlo, por ejemplo en observadores y cachés.',
    en: 'Watch a shared object without keeping it alive. With lock() you check whether it is still there before you use it, for example in observers and caches.',
  },
  topic: 'shared-ptr',
  difficulty: 'intermediate',
  minutes: 20,
  languages: ['es'],
  related: [15, 37, 71],
  underReview: true,
};

export default lesson016;
