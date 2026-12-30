import type { LessonEntry } from '../types';

const lesson080: LessonEntry = {
  id: 80,
  title: {
    es: 'Técnicas de depuración de memoria',
    en: 'Memory debugging techniques',
  },
  description: {
    es: 'AddressSanitizer, Valgrind y páginas de guarda para encontrar accesos fuera de rango y memoria corrompida, y qué se puede dejar encendido en producción.',
    en: 'AddressSanitizer, Valgrind and guard pages to find out-of-range accesses and corrupted memory, and what can be left on in production.',
  },
  topic: 'diagnostics',
  difficulty: 'advanced',
  minutes: 30,
  languages: ['es', 'en'],
  related: [],
  underReview: true,
};

export default lesson080;
