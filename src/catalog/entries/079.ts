import type { LessonEntry } from '../types';

const lesson079: LessonEntry = {
  id: 79,
  title: {
    es: 'Seguimiento y perfilado de memoria',
    en: 'Memory tracking and profiling',
  },
  description: {
    es: 'Cuenta cada reserva y cada liberación, guarda desde dónde se pidió y encuentra las que nadie llegó a liberar.',
    en: 'Count every allocation and every release, record where each one was requested, and find the ones that nobody freed.',
  },
  topic: 'diagnostics',
  difficulty: 'advanced',
  minutes: 40,
  languages: ['es', 'en'],
  related: [],
  underReview: true,
};

export default lesson079;
