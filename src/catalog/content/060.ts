import type { LessonContent } from '../types';

const content060: LessonContent = {
  en: [
    {
      title: 'Beginner level',
      theory: [
        'This comprehensive examination tests your understanding of all pointer concepts covered in the course.',
      ],
      examples: [
        {
          code: String.raw`// Example scenarios include:
// - Dangling pointers
// - Double delete
// - Memory leaks
// - Cyclic references`,
          explanation: [
            'Eight different scenarios test your diagnostic and problem-solving skills.',
          ],
        },
      ],
      exercises: [
        'Diagnose memory problems',
        'Apply appropriate fixes',
        'Achieve expert-level score',
      ],
    },
    {
      title: 'Intermediate level',
      theory: [
        'Each scenario represents a real-world memory management challenge with different severity levels and solution approaches.',
      ],
      examples: [
        {
          code: String.raw`// Scoring system:
// +10 points for diagnosis
// +25 points for correct fix
// -5 points for hints used`,
          explanation: [
            'The lesson calls 200 points or more its expert level. It is the score of a game, not a certificate.',
          ],
        },
      ],
      exercises: ['Complete all scenarios', 'Maximize your score', 'Master modern C++ solutions'],
    },
    {
      title: 'Expert level',
      theory: [
        'The final examination integrates concepts from basic pointers through advanced smart pointer usage, testing practical application skills.',
      ],
      examples: [
        {
          code: String.raw`// Perfect score: 280 points
// Expert level: 200+ points
// Competent level: 150+ points`,
          explanation: ['Achieve mastery by solving all scenarios without hints.'],
        },
      ],
      exercises: [
        'Achieve perfect score',
        'Demonstrate comprehensive mastery',
        'Apply knowledge to real projects',
      ],
    },
  ],
};

export default content060;
