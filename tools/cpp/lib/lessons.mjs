import { execFile } from 'node:child_process';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';

import prettier from 'prettier';

import { findFragments } from './fragments.mjs';

const LESSON_FILE = /^Lesson(\d+)_.*\.tsx$/;
const CONTENT_FILE = /^(\d+)\.ts$/;
const LESSON_PATH = /^(?:src\/lessons\/Lesson|src\/catalog\/[^/]+\/|tools\/cpp\/lessons\/)(\d+)/;
const TOOL_PATH = /^(?:tools\/cpp\/|\.github\/workflows\/cpp\.yml$)/;

const folderOf = (number) => `tools/cpp/lessons/${String(number).padStart(3, '0')}`;

/** The introduction of the catalog is lesson 0, which has no file among the others. */
export async function listLessons(root) {
  const numbersOf = (files, pattern) =>
    files.flatMap((file) => pattern.exec(file)?.[1] ?? []).map(Number);
  const numbers = [
    ...numbersOf(await readdir(path.join(root, 'src/lessons')), LESSON_FILE),
    ...numbersOf(await filesIn(root, 'src/catalog/content'), CONTENT_FILE),
  ];
  return [...new Set(numbers)].sort((a, b) => a - b);
}

/**
 * Reads a lesson: its examples, what `expected.json` says of them and the programs next to it.
 *
 * `sources` are the files whose C++ is checked. `missing` are the ones that are gone, and `uncovered`
 * other files that have C++ of the lesson. With `update`, `sources` leaves out the first and already
 * has the second.
 */
export async function readLesson(root, number, { update = false } = {}) {
  const folder = folderOf(number);
  const record = JSON.parse((await read(root, `${folder}/expected.json`)) ?? 'null');
  const own = (await readdir(path.join(root, 'src/lessons')))
    .filter((file) => Number(LESSON_FILE.exec(file)?.[1]) === number)
    .map((file) => `src/lessons/${file}`);
  const content = `src/catalog/content/${path.basename(folder)}.ts`;

  const recorded = record?.sources ?? own;
  const others = [...own, content].filter((file) => !recorded.includes(file));
  const missing = await filter(recorded, async (file) => (await read(root, file)) === undefined);
  const uncovered = await filter(
    others,
    async (file) => (await fragmentsOf(root, [file])).length > 0,
  );
  const sources = update
    ? [...recorded.filter((file) => !missing.includes(file)), ...uncovered]
    : recorded;
  return {
    number,
    folder,
    sources,
    missing: update ? [] : missing,
    uncovered: update ? [] : uncovered,
    entries: record?.examples ?? [],
    fragments: await fragmentsOf(root, sources),
    programs: await programsOf(root, folder),
  };
}

async function fragmentsOf(root, files) {
  const sources = await Promise.all(
    files.map(async (file) => ({ file, source: (await read(root, file)) ?? '' })),
  );
  return findFragments(sources);
}

async function programsOf(root, folder) {
  const files = await filesIn(root, folder);
  return Promise.all(
    files
      .filter((file) => file.endsWith('.cpp'))
      .sort()
      .map(async (file) => ({
        file: `${folder}/${file}`,
        source: await read(root, `${folder}/${file}`),
      })),
  );
}

export async function writeRecord(root, { folder, sources }, examples) {
  const file = path.join(root, folder, 'expected.json');
  const style = await prettier.resolveConfig(file);
  await mkdir(path.dirname(file), { recursive: true });
  const text = JSON.stringify({ sources, examples }, null, 2);
  await writeFile(file, await prettier.format(text, { ...style, parser: 'json' }));
}

/**
 * The lessons that change since a commit, or all of them if it is the check itself that changes. The
 * ones that change in the branch of the commit after this one leaves it do not count.
 */
export async function changedLessons(root, commit) {
  const git = async (...args) => {
    const { stdout } = await promisify(execFile)('git', ['-C', root, ...args]);
    return stdout.split('\n').filter(Boolean);
  };
  const files = [
    ...(await git('diff', '--name-only', '--no-renames', '--merge-base', commit, '--')),
    ...(await git('ls-files', '--others', '--exclude-standard')),
  ];
  const all = await listLessons(root);
  if (files.some((file) => TOOL_PATH.test(file) && !LESSON_PATH.test(file))) return all;

  const changed = new Set(files.map((file) => Number(LESSON_PATH.exec(file)?.[1])));
  return filter(all, async (number) => {
    if (changed.has(number)) return true;
    const record = JSON.parse((await read(root, `${folderOf(number)}/expected.json`)) ?? 'null');
    return record?.sources.some((source) => files.includes(source)) ?? false;
  });
}

/** The files of a folder that may not exist yet. */
function filesIn(root, folder) {
  return readdir(path.join(root, folder)).catch(() => []);
}

async function filter(list, matches) {
  const kept = await Promise.all(list.map(matches));
  return list.filter((_, index) => kept[index]);
}

/** The text of a file, or `undefined` if it is not there. */
async function read(root, file) {
  try {
    return await readFile(path.join(root, file), 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return undefined;
    throw error;
  }
}
