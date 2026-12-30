import type { LessonContent } from '../types';

const content034: LessonContent = {
  en: [
    {
      title: 'Beginner level',
      theory: [
        'shared_ptr<T[]> (C++17) provides array specialization with automatic delete[] and operator[] access. Usually std::vector is a better choice.',
      ],
      examples: [
        {
          code: String.raw`// Array specialization
std::shared_ptr<int[]> arr(new int[10]);
arr[0] = 42;  // operator[] available`,
          explanation: ['shared_ptr<T[]> automatically uses delete[] and provides array access.'],
        },
      ],
      exercises: [
        'Create shared array instances',
        'Compare with std::vector',
        'Understand automatic delete[]',
      ],
    },
    {
      title: 'Intermediate level',
      theory: [
        'Array specialization removes operator* and operator-> while adding operator[]. No size information is provided.',
      ],
      examples: [
        {
          code: String.raw`// Modern alternatives
std::vector<int> vec(10);     // Preferred
std::array<int, 10> arr;      // Fixed size
auto uptr = std::make_unique<int[]>(10); // Exclusive`,
          explanation: [
            'Modern C++ provides better alternatives. vector and array know their size, and at() checks the index; unique_ptr<int[]> offers neither.',
          ],
        },
      ],
      exercises: [
        'Compare performance characteristics',
        'Implement bounds checking',
        'Choose appropriate container types',
      ],
    },
    {
      title: 'Expert level',
      theory: [
        'Use shared_ptr<T[]> only when shared ownership of arrays is essential. Memory overhead and lack of size information make containers preferable.',
      ],
      examples: [
        {
          code: String.raw`// When shared_ptr<T[]> makes sense
class ImageBuffer {
    std::shared_ptr<uint8_t[]> pixels_;
public:
    std::shared_ptr<uint8_t[]> get_pixels() const { return pixels_; }
};`,
          explanation: [
            'Shared ownership of large buffers between multiple objects justifies shared_ptr<T[]>.',
          ],
        },
      ],
      exercises: [
        'Design shared buffer systems',
        'Profile memory usage vs alternatives',
        'Implement C API compatibility layers',
      ],
    },
  ],
};

export default content034;
