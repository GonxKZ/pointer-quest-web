import type { LessonEntry } from '../types';

const lesson014: LessonEntry = {
  id: 14,
  title: {
    es: 'std::shared_ptr: propiedad compartida',
    en: 'std::shared_ptr: shared ownership',
  },
  description: {
    es: 'Varios punteros poseen el mismo objeto y el último lo destruye. Sigue el contador de referencias y el bloque de control al copiar, asignar y soltar.',
    en: 'Several pointers own the same object, and the last one destroys it. Follow the reference count and the control block as you copy, assign and reset.',
  },
  topic: 'shared-ptr',
  difficulty: 'intermediate',
  minutes: 20,
  languages: ['es'],
  related: [],
  underReview: true,
};

export default lesson014;
