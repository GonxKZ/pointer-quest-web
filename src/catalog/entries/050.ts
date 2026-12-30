import type { LessonEntry } from '../types';

const lesson050: LessonEntry = {
  id: 50,
  title: {
    es: 'Realojar un vector de unique_ptr',
    en: 'Vector reallocation with unique_ptr',
  },
  description: {
    es: 'Qué hace un vector al realojar sus elementos en otra memoria, por qué los mueve en vez de copiarlos y qué ocurre si salta una excepción.',
    en: 'Advanced memory reallocation behavior, move semantics, and exception safety in containers.',
  },
  topic: 'unique-ptr',
  difficulty: 'advanced',
  minutes: 25,
  languages: ['en'],
  related: [],
};

export default lesson050;
