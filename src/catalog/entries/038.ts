import type { LessonEntry } from '../types';

const lesson038: LessonEntry = {
  id: 38,
  title: {
    es: 'atomic<shared_ptr> entre hilos',
    en: 'atomic<shared_ptr> across threads',
  },
  description: {
    es: 'Aprende a leer y cambiar un mismo shared_ptr desde varios hilos con atomic<shared_ptr>, que en la práctica usa un candado por dentro.',
    en: 'Learn thread-safe shared_ptr operations using atomic<shared_ptr>, which in practice takes a lock inside.',
  },
  topic: 'concurrency',
  difficulty: 'intermediate',
  minutes: 25,
  languages: ['es'],
  related: [],
  underReview: true,
};

export default lesson038;
