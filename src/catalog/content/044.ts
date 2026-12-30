import type { LessonContent } from '../types';

const content044: LessonContent = {
  es: [
    {
      title: 'Nivel avanzado',
      theory: [
        'El Observer Pattern con weak_ptr previene punteros colgantes cuando los observers se destruyen: antes de avisar a uno, el Subject comprueba con lock() que sigue vivo.',
      ],
      exercises: [
        'Implementa Subject con vector<weak_ptr<Observer>>',
        'Maneja observers destruidos automáticamente',
        'Crea notificaciones thread-safe',
        'Implementa diferentes tipos de observers',
        'Limpia automáticamente observers expirados',
      ],
    },
  ],
};

export default content044;
