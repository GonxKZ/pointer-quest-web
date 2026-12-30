import { render } from '@testing-library/react';
import { readdirSync, readFileSync } from 'fs';
import path from 'path';
import LessonStyles from '../LessonStyles';

const folder = path.resolve('src/lessons');

/** The class names that a lesson writes, also the ones that depend on something: `tab ${chosen ? 'active' : ''}`. */
function classNames(source: string): string[] {
  return [...source.matchAll(/className=(?:"([^"]+)"|\{`([^`]+)`\})/g)].flatMap(
    ([, fixed, built]) =>
      (fixed ?? (built ?? '').replace(/\$\{.*?'([\w-]*)'.*?\}/g, '$1')).split(' '),
  );
}

it('has a rule for every class name of the lessons that use it', () => {
  render(<LessonStyles />);
  const rules = document.head.textContent!;

  const missing = readdirSync(folder).flatMap((file) => {
    const source = readFileSync(path.join(folder, file), 'utf8');
    if (!source.includes('<LessonStyles')) return [];
    return [...new Set(classNames(source))]
      .filter((name) => !new RegExp(`\\.${name}(?![\\w-])`).test(rules))
      .map((name) => `${file}: ${name}`);
  });
  expect(missing).toEqual([]);
});
