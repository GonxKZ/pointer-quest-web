import type { LessonEntry } from '../types';

const lesson015: LessonEntry = {
  id: 15,
  title: {
    es: 'Ciclos de shared_ptr',
    en: 'shared_ptr cycles',
  },
  description: {
    es: 'Un padre y un hijo que se apuntan con shared_ptr no se liberan nunca. Aprende a ver el ciclo y a romperlo con weak_ptr.',
    en: 'A parent and a child that point at each other with shared_ptr are never freed. Learn to see the cycle and to break it with weak_ptr.',
  },
  topic: 'shared-ptr',
  difficulty: 'intermediate',
  minutes: 20,
  languages: ['es'],
  related: [16, 37, 71],
  underReview: true,
};

export default lesson015;
