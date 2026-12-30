import type { LessonEntry } from '../types';

const lesson019: LessonEntry = {
  id: 19,
  title: {
    es: 'Constructor de aliasing',
    en: 'The aliasing constructor',
  },
  description: {
    es: 'Un shared_ptr que apunta a un elemento y mantiene vivo el contenedor entero. Cuidado: si el vector crece, el elemento se muda y el puntero se queda colgando.',
    en: 'A shared_ptr that points at one element and keeps the whole container alive. Careful: if the vector grows, the element moves and the pointer is left dangling.',
  },
  topic: 'shared-ptr',
  difficulty: 'intermediate',
  minutes: 20,
  languages: ['es'],
  related: [59],
  underReview: true,
};

export default lesson019;
