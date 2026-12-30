import type { LessonContent } from '../types';

const content032: LessonContent = {
  en: [
    {
      title: 'Beginner level',
      theory: [
        'When exceptions occur between new and delete, memory leaks can happen. RAII (Resource Acquisition Is Initialization) prevents this automatically.',
      ],
      examples: [
        {
          code: String.raw`// DANGEROUS: Exception between new/delete
void risky() {
    Widget* ptr = new Widget();
    may_throw(); // Exception here!
    delete ptr;  // Never reached
}`,
          explanation: [
            'If may_throw() throws an exception, the delete statement is never reached, causing a memory leak.',
          ],
        },
      ],
      exercises: [
        'Identify memory leak scenarios with exceptions',
        'Implement RAII solutions with smart pointers',
        'Create custom exception guards',
      ],
    },
    {
      title: 'Intermediate level',
      theory: [
        'RAII ensures automatic cleanup during stack unwinding. When exceptions propagate up the call stack, destructors are called automatically.',
      ],
      examples: [
        {
          code: String.raw`// SAFE: RAII guarantees cleanup
void safe() {
    auto ptr = std::make_unique<Widget>();
    may_throw(); // Exception OK - destructor called
}`,
          explanation: [
            "unique_ptr's destructor is automatically called during stack unwinding, preventing memory leaks.",
          ],
        },
      ],
      exercises: [
        'Convert unsafe new/delete to RAII patterns',
        'Implement custom scope guards',
        'Understand stack unwinding mechanics',
      ],
    },
    {
      title: 'Expert level',
      theory: [
        'Exception safety levels: basic guarantee (no leaks), strong guarantee (no state change), and no-throw guarantee (never throws).',
      ],
      examples: [
        {
          code: String.raw`template<typename F>
class ScopeGuard {
    F cleanup_;
public:
    explicit ScopeGuard(F f) : cleanup_(f) {}
    ~ScopeGuard() { cleanup_(); }
};`,
          explanation: ['Custom scope guards provide RAII for complex cleanup scenarios.'],
        },
      ],
      exercises: [
        'Implement strong exception safety',
        'Design no-throw operations',
        'Analyze exception safety in large codebases',
      ],
    },
  ],
};

export default content032;
