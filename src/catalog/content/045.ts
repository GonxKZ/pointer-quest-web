import type { LessonContent } from '../types';

const content045: LessonContent = {
  es: [
    {
      title: 'Nivel avanzado',
      theory: [
        'El Command Pattern encapsula operaciones como objetos, permitiendo deshacer/rehacer, logging, y transacciones con gestión automática de memoria.',
      ],
      exercises: [
        'Crea CommandManager con unique_ptr<Command>',
        'Implementa sistema de undo/redo',
        'Diseña MacroCommands composites',
        'Añade logging persistente de comandos',
        'Implementa comandos thread-safe',
      ],
    },
  ],
};

export default content045;
