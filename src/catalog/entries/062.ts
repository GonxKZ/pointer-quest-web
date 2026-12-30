import type { LessonEntry } from '../types';

const lesson062: LessonEntry = {
  id: 62,
  title: {
    es: 'std::bit_cast: los mismos bits con otro tipo',
    en: 'std::bit_cast: the same bits as another type',
  },
  description: {
    es: 'Mira un float como un entero sin romper ninguna regla, también al compilar. Separa sus partes IEEE 754 y compara bit_cast con memcpy y con una unión.',
    en: 'Look at a float as an integer without breaking any rule, at compile time too. Take apart its IEEE 754 fields, and compare bit_cast with memcpy and with a union.',
  },
  topic: 'lifetime',
  difficulty: 'advanced',
  minutes: 22,
  languages: ['es', 'en'],
  related: [61, 66, 67, 105],
  underReview: true,
};

export default lesson062;
