import type { LessonEntry } from '../types';

const lesson017: LessonEntry = {
  id: 17,
  title: {
    es: 'std::make_shared',
    en: 'std::make_shared',
  },
  description: {
    es: 'Crea el objeto y su bloque de control en una sola reserva de memoria. Mira qué cambia frente a shared_ptr(new T) y cuándo no conviene.',
    en: 'Create the object and its control block in a single allocation. See what changes compared with shared_ptr(new T), and when it is not a good idea.',
  },
  topic: 'shared-ptr',
  difficulty: 'intermediate',
  minutes: 20,
  languages: ['es'],
  related: [43, 82],
  underReview: true,
};

export default lesson017;
