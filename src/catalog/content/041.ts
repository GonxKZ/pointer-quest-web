import type { LessonContent } from '../types';

const content041: LessonContent = {
  en: [
    {
      title: 'Beginner level',
      theory: [
        'Using const_cast to modify originally const objects results in undefined behavior: the standard forbids it, and compilers rely on that when they optimize.',
      ],
      examples: [
        {
          code: String.raw`const int x = 42;
int* px = const_cast<int*>(&x);
*px = 100; // UB!`,
          explanation: ['Compiler may assume const objects never change.'],
        },
      ],
      exercises: ['Identify UB scenarios', 'Find safe alternatives'],
    },
  ],
};

export default content041;
