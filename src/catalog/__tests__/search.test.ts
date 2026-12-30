import { lessons } from '..';
import type { LessonEntry } from '..';
import { searchLessons } from '../search';

const idsOf = (query: string) => searchLessons(query).map((lesson) => lesson.id);
const textOf = ({ title, description }: LessonEntry) =>
  [title.es, title.en, description.es, description.en].join(' ');

test('without words it finds every lesson', () => {
  expect(searchLessons('')).toEqual(lessons);
  expect(searchLessons('   ')).toEqual(lessons);
  // Neither does this say which one: all of them are lessons
  expect(searchLessons('Lecciones')).toEqual(lessons);
  expect(searchLessons('lessons')).toEqual(lessons);
});

test('"weak" finds every lesson whose title or description names weak_ptr', () => {
  const about = lessons.filter((lesson) => textOf(lesson).includes('weak_ptr'));
  const found = idsOf('weak');

  expect(about.length).toBeGreaterThan(3);
  expect(found).toEqual(expect.arrayContaining(about.map((lesson) => lesson.id)));
  expect(found).not.toContain(1);
});

test('capital letters and accents do not matter', () => {
  expect(idsOf('ARITMETICA')).toContain(24);
  expect(idsOf('aritmética')).toEqual(idsOf('aritmetica'));
});

test('it looks in both languages, whatever the one on the screen', () => {
  expect(idsOf('alignment')).toContain(29);
  expect(idsOf('alineación')).toContain(29);
});

test('with several words, the lesson has to have all of them', () => {
  const found = idsOf('punteros opacos');
  expect(found).toContain(94);
  expect(found.length).toBeLessThan(idsOf('punteros').length);
});

test('a number finds the lesson that has it, not those that contain its digits', () => {
  expect(idsOf('5')).toContain(5);
  expect(idsOf('5')).not.toContain(15);
  expect(idsOf('5')).not.toContain(50);
});

test('a number also finds the lessons that name it', () => {
  const numbersIn = (lesson: LessonEntry) => textOf(lesson).match(/\b\d+\b/g) ?? [];
  const about = lessons.filter((lesson) => numbersIn(lesson).length > 0);
  expect(about).not.toHaveLength(0);
  for (const lesson of about) {
    for (const number of numbersIn(lesson)) expect(idsOf(number)).toContain(lesson.id);
  }
});

test('a number with thousands of digits finds nothing, and does not break the page', () => {
  expect(searchLessons('9'.repeat(60_000))).toEqual([]);
});

// What people write around a number or a word, and is not part of what they look for
test.each([
  ['lección 5', '5'],
  ['Lesson 5', '5'],
  ['#5', '5'],
  ['"weak"', 'weak'],
  ["'weak'", 'weak'],
  ['`weak`', 'weak'],
  ['“weak”', 'weak'],
  ['‘weak’', 'weak'],
  ['«weak»', 'weak'],
])('%s finds the same as %s', (written, wanted) => {
  expect(idsOf(written)).toEqual(idsOf(wanted));
});

test('the signs of C++ are part of what they look for', () => {
  const found = searchLessons('T*');
  expect(found).not.toHaveLength(0);
  expect(found.filter((lesson) => !textOf(lesson).includes('*'))).toEqual([]);
});

test('text that nobody wrote finds nothing', () => {
  expect(searchLessons('xyzzy')).toEqual([]);
});
