import type { LessonContent } from '../types';

const content035: LessonContent = {
  en: [
    {
      title: 'Beginner level',
      theory: [
        'gsl::not_null<T*> is a lightweight wrapper that expresses non-null intent in API design. Part of the Guidelines Support Library (GSL).',
      ],
      examples: [
        {
          code: String.raw`// Clear intent
void process(gsl::not_null<Widget*> widget) {
    widget->do_something(); // No null check needed!
}`,
          explanation: ['Function signature clearly communicates that widget cannot be null.'],
        },
      ],
      exercises: [
        'Create not_null function parameters',
        'Identify null check elimination opportunities',
        'Design clear API contracts',
      ],
    },
    {
      title: 'Intermediate level',
      theory: [
        'not_null provides runtime validation on construction and assignment. The GSL always makes the check, and a null pointer ends the program.',
      ],
      examples: [
        {
          code: String.raw`// Runtime validation
Widget* maybe_null = get_widget();
if (maybe_null) {
    auto safe = gsl::not_null{maybe_null};
    process(safe); // Guaranteed non-null
}`,
          explanation: ['Explicit null check before creating not_null wrapper ensures safety.'],
        },
      ],
      exercises: [
        'Make the check fail and see how the program ends',
        'Implement validation strategies',
        'Integrate with existing codebases',
      ],
    },
    {
      title: 'Expert level',
      theory: [
        'Static analyzers understand not_null intent. Core Guidelines I.12 and F.23 recommend using not_null for API design clarity.',
      ],
      examples: [
        {
          code: String.raw`// Static analyzer benefits
void analyze_me(gsl::not_null<Widget*> guaranteed,
               Widget* maybe_null) {
    guaranteed->method(); // No warnings
    maybe_null->method(); // Analyzer warns
}`,
          explanation: [
            'A tool that understands not_null trusts the first pointer and warns about the second.',
          ],
        },
      ],
      exercises: [
        'Enable static analysis warnings',
        'Migrate existing APIs to not_null',
        'Measure performance impact',
      ],
    },
  ],
};

export default content035;
