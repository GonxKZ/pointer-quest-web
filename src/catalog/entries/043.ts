import type { LessonEntry } from '../types';

const lesson043: LessonEntry = {
  id: 43,
  title: {
    es: 'make_shared frente a shared_ptr(new T)',
    en: 'make_shared vs shared_ptr(new T)',
  },
  description: {
    es: 'Cuenta las reservas de memoria que hace cada uno. Repasa también cuándo es mejor el segundo: con un deleter propio, o con un objeto grande al que sobrevive algún weak_ptr.',
    en: 'Count the memory allocations that each one makes. Review too when the second is the better choice: with a custom deleter, or with a large object that some weak_ptr will outlive.',
  },
  topic: 'shared-ptr',
  difficulty: 'advanced',
  minutes: 25,
  languages: ['es'],
  related: [17, 82],
  underReview: true,
};

export default lesson043;
