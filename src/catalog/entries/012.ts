import type { LessonEntry } from '../types';

const lesson012: LessonEntry = {
  id: 12,
  title: {
    es: 'Move vs copy: semántica de unique_ptr',
    en: 'Move vs copy: unique_ptr semantics',
  },
  description: {
    es: 'Comprende por qué unique_ptr solo se puede mover, no copiar. ¡Fundamento de move semantics!',
    en: 'Understand why a unique_ptr can only be moved, not copied. The foundation of move semantics!',
  },
  topic: 'unique-ptr',
  difficulty: 'intermediate',
  minutes: 20,
  languages: ['es'],
  related: [],
  underReview: true,
};

export default lesson012;
