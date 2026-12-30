import type { LessonContent } from '../types';

const content038: LessonContent = {
  en: [
    {
      title: 'Beginner level',
      theory: [
        'atomic<shared_ptr> (C++20) provides thread-safe operations like load, store, and compare_exchange. The standard libraries that have it take a small lock inside, so it is not lock-free.',
      ],
      examples: [
        {
          code: String.raw`atomic<shared_ptr<int>> atomic_ptr;
auto local = atomic_ptr.load(); // Thread-safe`,
          explanation: [
            'Atomic operations prevent data races on the pointer itself, not on the object it points at.',
          ],
        },
      ],
      exercises: [
        'Implement a stack that several threads share, and print is_lock_free()',
        'Understand memory ordering',
      ],
    },
  ],
};

export default content038;
