import type { LessonEntry } from '../types';

const lesson023: LessonEntry = {
  id: 23,
  title: {
    es: 'Punteros a miembros de datos',
    en: 'Pointers to data members',
  },
  description: {
    es: 'Un int C::* señala un campo de la clase, no el de un objeto concreto. Sirve para elegir el campo en ejecución y para escribir funciones que valen para varios.',
    en: 'An int C::* names a field of the class, not the field of one object. Use it to pick the field at run time and to write functions that work with several of them.',
  },
  topic: 'basics',
  difficulty: 'intermediate',
  minutes: 20,
  languages: ['en'],
  related: [],
  underReview: true,
};

export default lesson023;
