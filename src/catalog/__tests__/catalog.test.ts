import { difficulties, getContentLoader, getLesson, introduction, lessons, topics } from '..';
import type { Language, TextBlock } from '..';

const languages: Language[] = ['es', 'en'];

function repeated(texts: string[]): string[] {
  return texts.filter((text, index) => texts.indexOf(text) !== index);
}

function textOf(block: TextBlock): string {
  if (typeof block === 'string') return block;
  return (Array.isArray(block) ? block : block.steps).join('\n');
}

test('there are 120 lessons, in the order of their numbers', () => {
  expect(lessons.map((lesson) => lesson.id)).toEqual(
    Array.from({ length: 120 }, (_, index) => index + 1),
  );
});

test.each(languages)(
  'in "%s" every lesson has a title and a description of its own',
  (language) => {
    const titles = lessons.map((lesson) => lesson.title[language].trim());
    const descriptions = lessons.map((lesson) => lesson.description[language].trim());

    expect(titles.concat(descriptions)).not.toContain('');
    expect(repeated(titles)).toEqual([]);
    expect(repeated(descriptions)).toEqual([]);
    // The old list called them "Lección 7" and "Contenido interactivo de la lección 7."
    expect(titles.concat(descriptions).filter((text) => /(lección|lesson) \d/i.test(text))).toEqual(
      [],
    );
  },
);

test('every description is translated, not copied', () => {
  // A title can be the same in both languages: std::make_shared
  const copied = lessons.filter(({ description }) => description.es === description.en);
  expect(copied.map((lesson) => lesson.id)).toEqual([]);
});

test('every lesson has a topic, a difficulty, a duration and a language', () => {
  const topicIds: string[] = topics.map((topic) => topic.id);
  const difficultyIds: string[] = difficulties.map((difficulty) => difficulty.id);

  for (const lesson of lessons) {
    expect(topicIds).toContain(lesson.topic);
    expect(difficultyIds).toContain(lesson.difficulty);
    expect(lesson.minutes).toBeGreaterThan(0);
    expect(lesson.languages).not.toHaveLength(0);
    expect(repeated(lesson.languages)).toEqual([]);
  }
});

test('no topic and no difficulty is empty', () => {
  const used = new Set<string>(lessons.flatMap(({ topic, difficulty }) => [topic, difficulty]));
  expect([...topics, ...difficulties].filter(({ id }) => !used.has(id))).toEqual([]);
});

test('related lessons exist, and none is related to itself', () => {
  for (const { id, related } of lessons) {
    expect(related.filter((other) => !getLesson(other))).toEqual([]);
    expect(related).not.toContain(id);
    expect(related.filter((other, index) => related.indexOf(other) !== index)).toEqual([]);
  }
});

test('a lesson is found by its number, and other numbers find nothing', () => {
  expect(getLesson(7)?.id).toBe(7);
  expect([0, 121, -1, 1.5, NaN].map(getLesson)).toEqual(Array(5).fill(undefined));
});

test('28 texts have theory: the introduction and 27 lessons', () => {
  const numbers = Array.from({ length: 121 }, (_, index) => index);
  expect(numbers.filter((id) => getContentLoader(id))).toEqual([
    0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 24, 32, 33, 34, 35, 37, 38, 40, 41, 42, 44, 45, 47,
    48, 60,
  ]);
});

test('nobody gets the theory of another lesson', async () => {
  for (const id of [0, ...lessons.map((lesson) => lesson.id)]) {
    const load = getContentLoader(id);
    if (!load) continue;
    const file = await import(`../content/${String(id).padStart(3, '0')}.ts`);
    expect(await load()).toBe(file.default);
  }
});

test('the introduction is written in both languages', async () => {
  const content = await getContentLoader(0)?.();
  expect(content?.es?.length).toBeGreaterThan(0);
  expect(content?.en?.map((section) => section.examples?.length)).toEqual(
    content?.es?.map((section) => section.examples?.length),
  );
  expect(introduction.title.es).not.toBe(introduction.title.en);
});

test('every theory has text, and its marks are closed', async () => {
  for (const id of [0, ...lessons.map((lesson) => lesson.id)]) {
    const content = await getContentLoader(id)?.();
    if (!content) continue;

    const sections = languages.flatMap((language) => content[language] ?? []);
    expect(sections).not.toHaveLength(0);
    for (const { title, theory, examples = [], exercises = [] } of sections) {
      expect(title).not.toBe('');
      expect(theory).not.toHaveLength(0);
      expect(examples.filter(({ code }) => !code.trim())).toEqual([]);

      const text = [...theory, ...examples.flatMap((example) => example.explanation), exercises]
        .map(textOf)
        .join('\n');
      // What was `code` leaves a letter behind: a **`T*`** without it would look like an open mark
      const withoutMarks = text.replace(/`[^`\n]+`/g, 'x').replace(/\*\*[^*\n]+\*\*/g, '');
      expect(withoutMarks).not.toMatch(/\*\*|`/);
    }
  }
});
