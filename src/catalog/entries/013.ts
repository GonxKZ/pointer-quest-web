import type { LessonEntry } from '../types';

const lesson013: LessonEntry = {
  id: 13,
  title: {
    es: 'Deleters propios',
    en: 'Custom deleters',
  },
  description: {
    es: 'Enseña a unique_ptr a cerrar un archivo o a devolver cualquier otro recurso con una función, una lambda o un objeto con estado, y compara lo que ocupa cada opción.',
    en: 'Teach unique_ptr to close a file or release any other resource with a function, a lambda or an object with state, and compare the size of each option.',
  },
  topic: 'unique-ptr',
  difficulty: 'intermediate',
  minutes: 20,
  languages: ['es'],
  related: [33, 40, 75],
  underReview: true,
};

export default lesson013;
