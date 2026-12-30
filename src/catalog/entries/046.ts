import type { LessonEntry } from '../types';

const lesson046: LessonEntry = {
  id: 46,
  title: {
    es: 'El idiom Pimpl con unique_ptr',
    en: 'The Pimpl idiom with unique_ptr',
  },
  description: {
    es: 'Esconde los miembros privados detrás de un unique_ptr, para que cambiar la implementación no obligue a recompilar a quien incluye la cabecera.',
    en: 'Hide the private members behind a unique_ptr, so that changing the implementation does not force everybody who includes the header to recompile.',
  },
  topic: 'patterns',
  difficulty: 'advanced',
  minutes: 25,
  languages: ['es'],
  related: [93, 94],
};

export default lesson046;
