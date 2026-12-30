import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';

import { main } from './lib/main.mjs';

const lesson1 = [
  'export const cppCode = `#include <iostream>',
  '',
  'int main() {',
  '  int* p = new int(1);',
  '  std::cout << *p;',
  '  delete p;',
  '}`;',
  '',
].join('\n');
const lesson2 = [
  'export const examples = {',
  '  copied: `int a = 1;\nint b = c;`,',
  '  piece: `widget.run();\nwidget.stop();`,',
  '  list: `1. Reserve;\n2. Free;`,',
  '};',
  '',
].join('\n');

describe('check', () => {
  let root;
  const file = (name) => path.join(root, name);
  const edit = async (name, change) =>
    writeFile(file(name), change(await readFile(file(name), 'utf8')));
  const git = (...args) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8' });
  const commit = () => {
    git('add', '.');
    git('-c', 'user.name=x', '-c', 'user.email=x@example.com', 'commit', '--quiet', '-m', 'x');
  };
  const run = async (args, options) => {
    const output = [];
    const code = await main(args, { root, write: (line) => output.push(line), ...options });
    return { code, output: output.join('\n') };
  };
  const check = (...args) => run(args);

  before(async () => {
    root = await mkdtemp(path.join(tmpdir(), 'pointer-quest-check-'));
    await mkdir(file('src/lessons'), { recursive: true });
    await writeFile(file('src/lessons/Lesson01_RawPtr.tsx'), lesson1);
    await writeFile(file('src/lessons/Lesson02_Lifetime.tsx'), lesson2);
    git('init', '--quiet');
    commit();
  });
  after(() => rm(root, { recursive: true, force: true }));

  it('records a lesson, accepts it afterwards and says the same each time', async () => {
    assert.equal((await check('--update', '1')).code, 0);
    assert.equal(
      git('status', '--porcelain', '--untracked-files=all'),
      '?? tools/cpp/lessons/001/expected.json\n',
    );
    commit();

    const first = await check('1');
    assert.deepEqual(first, await check('1'));
    assert.equal(first.code, 0);
    assert.match(first.output, /1 lesson and 1 example: 1 compiles/);
  });

  it('fails with the file and the line when an example stops compiling', async () => {
    await edit('src/lessons/Lesson01_RawPtr.tsx', (text) => text.replace('int(1);', 'int(1)'));
    const { code, output } = await check('--since', 'HEAD');

    assert.equal(code, 1);
    assert.match(
      output,
      /^src\/lessons\/Lesson01_RawPtr\.tsx:5: lesson 1, cppCode: it compiled with GCC and now does not: expected ',' or ';' before 'std'$/m,
    );
    assert.match(
      output,
      /^src\/lessons\/Lesson01_RawPtr\.tsx:4: lesson 1, cppCode: it compiled with Clang and now does not: expected ';'/m,
    );
    git('checkout', '--quiet', '.');
  });

  it('marks the line of each problem on GitHub', async () => {
    await edit('src/lessons/Lesson01_RawPtr.tsx', (text) => text.replace('*p;', '*p % "a";'));
    const { output } = await run(['1'], { annotate: true });

    assert.match(
      output,
      /^::error file=src\/lessons\/Lesson01_RawPtr\.tsx,line=5::lesson 1, cppCode: .* 'operator%25'$/m,
    );
    git('checkout', '--quiet', '.');
  });

  it('asks a person what the examples that do not compile are', async () => {
    const { code, output } = await check('2', '--update');

    assert.equal(code, 1);
    assert.equal(output.match(/its `kind` has to be/g).length, 3);
    await edit('tools/cpp/lessons/002/expected.json', (text) => {
      const record = JSON.parse(text);
      const kinds = ['complete', 'snippet', 'other-language'];
      kinds.forEach((kind, index) => (record.examples[index].kind = kind));
      return JSON.stringify(record);
    });
    assert.equal((await check('--update', '2')).code, 0);
    commit();
  });

  it('lists the errors that a lesson already has, without failing', async () => {
    const { code, output } = await check('1-2');

    assert.equal(code, 0);
    assert.match(
      output,
      /^src\/lessons\/Lesson02_Lifetime\.tsx:3: lesson 2, copied: known error: 2: 'c' was not declared in this scope$/m,
    );
    assert.match(
      output,
      /2 lessons and 4 examples: 1 compiles, 1 has an error of its own, 1 snippet, 0 deliberate errors, 1 in another language/,
    );
  });

  it('shares the lessons out among several runs', async () => {
    const first = await check('--shard', '1/2');
    const second = await check('--shard', '2/2');

    assert.match(first.output, /^1 lesson and 1 example: 1 compiles/m);
    assert.match(second.output, /^1 lesson and 3 examples: 0 compile/m);
  });

  it('fails when an error is fixed and nobody records it, and then records only that lesson', async () => {
    await edit('src/lessons/Lesson02_Lifetime.tsx', (text) =>
      text.replace('int b = c;', 'int b = a;'),
    );
    const { code, output } = await check();

    assert.equal(code, 1);
    assert.match(
      output,
      /^src\/lessons\/Lesson02_Lifetime\.tsx:2: lesson 2, copied: it compiles with GCC now, and the record still says/m,
    );

    assert.equal((await check('--update', '2')).code, 0);
    assert.equal(git('status', '--porcelain', 'tools'), ' M tools/cpp/lessons/002/expected.json\n');
    commit();
  });

  it('runs the programs next to the record', async (test) => {
    const program = file('tools/cpp/lessons/001/dynamic-memory.cpp');
    test.after(() => rm(program));
    await writeFile(program, '#include "lesson/cppCode.cpp"\n');
    const good = await check('--since', 'HEAD');
    await edit('src/lessons/Lesson01_RawPtr.tsx', (text) =>
      text.replace('delete p;', '// delete p;'),
    );
    const bad = await check('1');
    git('checkout', '--quiet', '.');

    assert.equal(good.code, 0);
    assert.match(good.output, /1 program run/);
    assert.equal(bad.code, 1);
    assert.match(
      bad.output,
      /^tools\/cpp\/lessons\/001\/dynamic-memory\.cpp: lesson 1: memory check: .*leaked/m,
    );
  });

  it('does nothing when there is nothing to check', async () => {
    const nothing = { code: 0, output: 'There are no lessons to check.' };

    assert.deepEqual(await check('--since', 'HEAD'), nothing);
    assert.deepEqual(await check('--shard', '3/3'), nothing);
  });

  it('warns of the C++ that nobody checks yet', async () => {
    await mkdir(file('src/catalog/content'), { recursive: true });
    await writeFile(file('src/catalog/content/001.ts'), lesson1);
    const { code, output } = await check('1');
    assert.equal(code, 0);
    assert.match(
      output,
      /^src\/catalog\/content\/001\.ts: lesson 1: it has C\+\+ that nobody checks yet: `--update 1` adds it$/m,
    );
  });

  it('records the C++ of a new file, and fails when the file is gone', async () => {
    assert.equal((await check('--update', '1')).code, 0);
    const added = await check('1');
    assert.equal(added.code, 0);
    assert.match(added.output, /^1 lesson and 2 examples: 2 compile/m);

    await rm(file('src/catalog/content/001.ts'));
    const { code, output } = await check('1');

    assert.equal(code, 1);
    assert.match(
      output,
      /^src\/catalog\/content\/001\.ts: lesson 1: it is one of its sources and is not there$/m,
    );
  });

  it('does not pass because the lessons are somewhere else', async (test) => {
    const empty = await mkdtemp(path.join(tmpdir(), 'pointer-quest-check-'));
    test.after(() => rm(empty, { recursive: true }));
    await mkdir(path.join(empty, 'src/lessons'), { recursive: true });
    const { code, output } = await run([], { root: empty });

    assert.equal(code, 2);
    assert.match(output, /^There are no lessons in src\/lessons\.$/m);
  });

  it('rejects what it does not understand', async () => {
    const wrong = ['x', '3', '2-1', '--unknown', '--since HEAD 1', '--shard 0/2', '--shard 3/2'];
    for (const args of wrong) {
      const { code, output } = await check(...args.split(' '));
      assert.equal(code, 2, args);
      assert.match(output, /Usage: node tools\/cpp\/check\.mjs/);
    }
  });
});
