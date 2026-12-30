import type { LessonEntry } from '../types';

const lesson025: LessonEntry = {
  id: 25,
  title: {
    es: 'std::span: una vista de un array',
    en: 'std::span: a view of an array',
  },
  description: {
    es: 'Un puntero y un tamaño que viajan juntos. Pasa a una función un array, un vector o solo un trozo de ellos sin copiar los datos.',
    en: 'A pointer and a size that travel together. Pass an array, a vector or just a piece of them to a function without copying the data.',
  },
  topic: 'containers',
  difficulty: 'intermediate',
  minutes: 20,
  languages: ['en'],
  related: [54, 72, 73],
  underReview: true,
};

export default lesson025;
