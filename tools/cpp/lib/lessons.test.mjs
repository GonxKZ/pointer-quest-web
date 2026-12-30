import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';

import { changedLessons, listLessons, readLesson, writeRecord } from './lessons.mjs';

const cpp = 'export const code = `int a = 1;\nint* p = &a;`;\n';

describe('lessons', () => {
  let root;
  const write = async (file, text) => {
    await mkdir(path.dirname(path.join(root, file)), { recursive: true });
    await writeFile(path.join(root, file), text);
  };
  const git = (...args) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8' });
  const commit = () => {
    git('add', '.');
    git('-c', 'user.name=x', '-c', 'user.email=x@example.com', 'commit', '--quiet', '-m', 'x');
  };
  const restore = () => {
    git('checkout', '--quiet', '.');
    git('clean', '--quiet', '--force', '-d');
  };

  before(async () => {
    root = await mkdtemp(path.join(tmpdir(), 'pointer-quest-lessons-'));
    await write('src/lessons/Lesson01_RawPtr.tsx', cpp);
    await write('src/lessons/Lesson12_Moves.tsx', cpp);
    await write('src/lessons/Lesson120_Exam.tsx', cpp);
    await write('src/lessons/__tests__/Lesson01_RawPtr.test.tsx', cpp);
    await write('src/lessons/index.ts', '');
    await write('.prettierrc.json', '{ "printWidth": 100 }');
    await write('src/catalog/content/000.ts', cpp);
    await write('src/catalog/content/001.ts', cpp);
    await write('src/catalog/content/012.ts', 'export const theory = `One.\nTwo.`;\n');
    await write('src/examples/stack.ts', cpp);
    await write(
      'tools/cpp/lessons/012/expected.json',
      '{ "sources": ["src/lessons/Lesson12_Moves.tsx", "src/examples/stack.ts"], "examples": [] }',
    );
    await write('tools/cpp/lessons/012/moves.cpp', 'int main() {}\n');
    git('init', '--quiet');
    commit();
  });
  after(() => rm(root, { recursive: true, force: true }));

  it('knows the lessons by the number of their files, also when only the catalog has one', async () => {
    assert.deepEqual(await listLessons(root), [0, 1, 12, 120]);
    assert.deepEqual((await readLesson(root, 0)).uncovered, ['src/catalog/content/000.ts']);
  });

  it('reads the examples of a lesson, what is recorded of them and its programs', async () => {
    const lesson = await readLesson(root, 12);

    assert.deepEqual(
      lesson.fragments.map(({ name, file }) => [name, file]),
      [
        ['example', 'src/lessons/Lesson12_Moves.tsx'],
        ['example-2', 'src/examples/stack.ts'],
      ],
    );
    assert.deepEqual(lesson.programs, [
      { file: 'tools/cpp/lessons/012/moves.cpp', source: 'int main() {}\n' },
    ]);
    assert.deepEqual(lesson.uncovered, []);
  });

  it('notices the C++ of a lesson that is in a file nobody checks, and takes it to record it', async () => {
    const own = 'src/lessons/Lesson01_RawPtr.tsx';
    const content = 'src/catalog/content/001.ts';
    const lesson = await readLesson(root, 1);
    assert.deepEqual(lesson.sources, [own]);
    assert.deepEqual(lesson.uncovered, [content]);

    const recorded = await readLesson(root, 1, { update: true });
    assert.deepEqual(recorded.sources, [own, content]);
    assert.deepEqual(
      recorded.fragments.map(({ file }) => file),
      [own, content],
    );
    assert.deepEqual(recorded.uncovered, []);
  });

  it('notices the files that are gone, and forgets them to record it', async () => {
    const own = 'src/lessons/Lesson120_Exam.tsx';
    const gone = 'src/examples/gone.ts';
    await write(
      'tools/cpp/lessons/120/expected.json',
      JSON.stringify({ sources: [own, gone], examples: [] }),
    );
    assert.deepEqual((await readLesson(root, 120)).missing, [gone]);

    const recorded = await readLesson(root, 120, { update: true });
    assert.deepEqual(recorded.sources, [own]);
    assert.deepEqual(recorded.missing, []);
  });

  it('writes the record the way Prettier leaves it', async () => {
    const lesson = await readLesson(root, 1, { update: true });
    const examples = [{ name: 'example', hash: '0', uses: ['template struct A<int>;'] }];
    await writeRecord(root, lesson, examples);

    assert.equal(
      await readFile(path.join(root, 'tools/cpp/lessons/001/expected.json'), 'utf8'),
      `{
  "sources": ["src/lessons/Lesson01_RawPtr.tsx", "src/catalog/content/001.ts"],
  "examples": [
    {
      "name": "example",
      "hash": "0",
      "uses": ["template struct A<int>;"]
    }
  ]
}
`,
    );
    assert.deepEqual((await readLesson(root, 1)).uncovered, []);
  });

  it('finds the lessons that change since a commit', async () => {
    const changed = async (...files) => {
      restore();
      for (const file of files) await write(file, `${cpp}// changed\n`);
      return changedLessons(root, 'HEAD');
    };

    assert.deepEqual(await changed(), []);
    assert.deepEqual(await changed('src/lessons/Lesson01_RawPtr.tsx'), [1]);
    assert.deepEqual(await changed('src/catalog/content/012.ts', 'src/lessons/index.ts'), [12]);
    assert.deepEqual(await changed('tools/cpp/lessons/012/moves.cpp'), [12]);
    assert.deepEqual(await changed('src/examples/stack.ts'), [12]);
    assert.deepEqual(await changed('tools/cpp/image/prelude.h'), [0, 1, 12, 120]);
    assert.deepEqual(await changed('.github/workflows/cpp.yml'), [0, 1, 12, 120]);
  });

  it('leaves out the lessons that change in the other branch', async () => {
    restore();
    git('switch', '--quiet', '--create', 'other');
    await write('src/lessons/Lesson120_Exam.tsx', `${cpp}// changed there\n`);
    commit();
    git('switch', '--quiet', '-');
    await write('src/lessons/Lesson01_RawPtr.tsx', `${cpp}// changed here\n`);

    assert.deepEqual(await changedLessons(root, 'other'), [1]);
  });
});
