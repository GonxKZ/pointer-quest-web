import type { LessonEntry } from '../types';

const lesson030: LessonEntry = {
  id: 30,
  title: {
    es: 'Placement new',
    en: 'Placement new',
  },
  description: {
    es: 'Construye un objeto en una memoria que ya tienes. Tú te encargas de que esté bien alineada y de llamar al destructor, y así puedes hacer tu propio pool.',
    en: 'Build an object in memory you already have. You make sure it is properly aligned and you call the destructor, and that lets you write your own pool.',
  },
  topic: 'low-level',
  difficulty: 'intermediate',
  minutes: 25,
  languages: ['en'],
  related: [64, 65],
};

export default lesson030;
