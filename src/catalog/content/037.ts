import type { LessonContent } from '../types';

const content037: LessonContent = {
  en: [
    {
      title: 'Beginner level',
      theory: [
        'When shared_ptr objects reference each other in a cycle, they prevent each other from being destroyed, causing memory leaks.',
      ],
      examples: [
        {
          code: String.raw`auto a = make_shared<Node>();
auto b = make_shared<Node>();
a->next = b; b->prev = a; // Cycle!`,
          explanation: ['Both nodes keep each other alive forever.'],
        },
      ],
      exercises: ['Identify cyclic references', 'Break cycles with weak_ptr'],
    },
  ],
};

export default content037;
