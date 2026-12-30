import type { LessonEntry } from '../types';

const lesson039: LessonEntry = {
  id: 39,
  title: {
    es: 'Destructores virtuales',
    en: 'Virtual destructors',
  },
  description: {
    es: 'Borrar un objeto derivado a través de un puntero a su base es comportamiento indefinido si el destructor de la base no es virtual. Mira el orden de destrucción y qué cuesta la vtable.',
    en: 'Deleting a derived object through a pointer to its base is undefined behavior unless the destructor of the base is virtual. See the order of destruction and what the vtable costs.',
  },
  topic: 'ownership',
  difficulty: 'intermediate',
  minutes: 25,
  languages: ['en'],
  related: [81],
};

export default lesson039;
