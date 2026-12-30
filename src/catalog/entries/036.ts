import type { LessonEntry } from '../types';

const lesson036: LessonEntry = {
  id: 36,
  title: {
    es: 'Propiedad explícita con owner<T*>',
    en: 'Explicit ownership with owner<T*>',
  },
  description: {
    es: 'owner<T*> no libera nada: es una marca que dice qué punteros tiene que liberar alguien. Úsala para ordenar código antiguo antes de pasarlo a punteros inteligentes.',
    en: 'owner<T*> frees nothing: it is a label that says which pointers somebody has to delete. Use it to tidy up old code before you move it to smart pointers.',
  },
  topic: 'ownership',
  difficulty: 'intermediate',
  minutes: 25,
  languages: ['en'],
  related: [],
};

export default lesson036;
