import type { LessonEntry } from '../types';

const lesson018: LessonEntry = {
  id: 18,
  title: {
    es: 'enable_shared_from_this',
    en: 'enable_shared_from_this',
  },
  description: {
    es: 'Cómo consigue un objeto un shared_ptr a sí mismo sin crear un segundo dueño, por qué no puede hacerlo en su constructor y qué significa bad_weak_ptr.',
    en: 'How an object gets a shared_ptr to itself without creating a second owner, why it cannot do so in its constructor, and what bad_weak_ptr means.',
  },
  topic: 'shared-ptr',
  difficulty: 'intermediate',
  minutes: 20,
  languages: ['es'],
  related: [],
  underReview: true,
};

export default lesson018;
