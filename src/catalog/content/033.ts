import type { LessonContent } from '../types';

const content033: LessonContent = {
  en: [
    {
      title: 'Beginner level',
      theory: [
        'shared_ptr allows custom deletion logic stored in the control block. Different deleter types have varying memory and performance impacts.',
      ],
      examples: [
        {
          code: String.raw`// Custom deleter for FILE*
std::shared_ptr<FILE> file_ptr(
    fopen("data.txt", "r"),
    [](FILE* f) { if(f) fclose(f); }
);`,
          explanation: ['Custom lambda deleter ensures proper cleanup of C resources.'],
        },
      ],
      exercises: [
        'Implement RAII for FILE* resources',
        'Create custom deleters for arrays',
        'Handle C API resources safely',
      ],
    },
    {
      title: 'Intermediate level',
      theory: [
        'Control block contains reference counts, deleter object, and allocator. Different deleter types affect memory overhead.',
      ],
      examples: [
        {
          code: String.raw`// Function pointer deleter
void my_deleter(Widget* p) { delete p; }
auto sp = std::shared_ptr<Widget>(new Widget(), my_deleter);`,
          explanation: [
            'The control block stores the function pointer, so it grows by the size of a pointer. An empty lambda does not make it grow.',
          ],
        },
      ],
      exercises: [
        'Compare deleter memory overhead',
        'Optimize custom deleters for performance',
        'Understand control block internals',
      ],
    },
    {
      title: 'Expert level',
      theory: [
        'Type erasure allows different deleters in same shared_ptr type. make_shared vs custom deleter affects allocation patterns and performance.',
      ],
      examples: [
        {
          code: String.raw`// Large lambda capture increases control block size
int context = 42;
auto sp = std::shared_ptr<Widget>(new Widget(),
    [context](Widget* w) { /* uses context */ delete w; });`,
          explanation: [
            'Captured variables are stored in the control block, increasing memory usage.',
          ],
        },
      ],
      exercises: [
        'Design efficient custom deleters',
        'Profile memory usage with different deleters',
        'Implement zero-overhead deleter patterns',
      ],
    },
  ],
};

export default content033;
