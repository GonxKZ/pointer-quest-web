import type { LessonContent } from '../types';

const content040: LessonContent = {
  en: [
    {
      title: 'Beginner level',
      theory: [
        'Empty Base Optimization (EBO) allows stateless deleters to add no memory overhead to unique_ptr.',
      ],
      examples: [
        {
          code: String.raw`sizeof(unique_ptr<int>) == 8; // With default deleter, on a 64-bit platform
sizeof(unique_ptr<int, function<void(int*)>>) > 8; // With std::function`,
          explanation: ['Stateful deleters increase unique_ptr size.'],
        },
      ],
      exercises: ['Measure deleter overhead', 'Optimize memory usage'],
    },
  ],
};

export default content040;
