import type { LessonEntry } from '../types';

const lesson065: LessonEntry = {
  id: 65,
  title: {
    es: 'Placement new avanzado',
    en: 'Advanced placement new',
  },
  description: {
    es: 'Qué hacer si un constructor falla a mitad de un array, y cómo usan placement new los asignadores, los recursos PMR y los pools pensados para la caché.',
    en: 'What to do when a constructor fails halfway through an array, and how allocators, PMR resources and cache-aware pools use placement new.',
  },
  topic: 'low-level',
  difficulty: 'advanced',
  minutes: 35,
  languages: ['es', 'en'],
  related: [30, 64],
  underReview: true,
};

export default lesson065;
