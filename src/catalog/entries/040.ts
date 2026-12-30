import type { LessonEntry } from '../types';

const lesson040: LessonEntry = {
  id: 40,
  title: {
    es: 'El estado del deleter y el tamaño de unique_ptr',
    en: 'Deleter state impact on unique_ptr size',
  },
  description: {
    es: 'Explora cómo cambia el tamaño de un unique_ptr según el tipo de su deleter, y cuándo la optimización de base vacía (EBO) hace que no ocupe nada.',
    en: 'Explore how different deleter types affect unique_ptr memory footprint and EBO optimization.',
  },
  topic: 'unique-ptr',
  difficulty: 'intermediate',
  minutes: 25,
  languages: ['es'],
  related: [13, 33, 75],
  underReview: true,
};

export default lesson040;
