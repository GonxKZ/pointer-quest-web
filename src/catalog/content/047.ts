import type { LessonContent } from '../types';

const content047: LessonContent = {
  es: [
    {
      title: 'Nivel avanzado',
      theory: [
        'El Strategy Pattern con function pointers permite cambiar algoritmos dinámicamente sin virtual functions. La llamada es igual de indirecta, así que cuesta parecido.',
      ],
      exercises: [
        'Implementa Context con function pointer strategy',
        'Crea registry de estrategias disponibles',
        'Compara performance vs virtual functions',
        'Usa std::function para mayor flexibilidad',
        'Implementa strategy switching thread-safe',
      ],
    },
  ],
};

export default content047;
