import type { LessonContent } from '../types';

const content042: LessonContent = {
  en: [
    {
      title: 'Beginner level',
      theory: [
        'Factory patterns with unique_ptr provide clear ownership semantics and exception safety.',
      ],
      examples: [
        {
          code: String.raw`unique_ptr<Shape> createShape(const string& type) {
  return make_unique<Circle>();
}`,
          explanation: ['Factory functions transfer ownership to caller.'],
        },
      ],
      exercises: ['Implement factory patterns', 'Use builder pattern with unique_ptr'],
    },
  ],
};

export default content042;
