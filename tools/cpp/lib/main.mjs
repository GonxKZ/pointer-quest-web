import { parseArgs } from 'node:util';

import { compile } from './compile.mjs';
import { changedLessons, listLessons, readLesson, writeRecord } from './lessons.mjs';
import { runPrograms } from './programs.mjs';
import { needsCompiling, pair, problemsOf, recordOf } from './record.mjs';

const USAGE = `Usage: node tools/cpp/check.mjs [options] [<lesson> | <first>-<last>]...

Compiles the C++ of the lessons with GCC and Clang, runs their programs and compares the result with
tools/cpp/lessons/<lesson>/expected.json. Without numbers it checks all of them.

  --update          records the result, instead of failing when it is not the recorded one
  --since <commit>  checks only the lessons that change since that commit
  --shard <n>/<of>  checks only one part of them, to share them out among several runs
  --help            shows this text`;

/**
 * @param {string[]} args
 * @param {{ root: string, write: (line: string) => void, annotate?: boolean }} environment
 *   `annotate` also writes the problems the way GitHub shows them next to the code.
 * @returns {Promise<number>} 0 if everything is as recorded, 1 if not and 2 if the order is wrong.
 */
export async function main(args, { root, write, annotate = false }) {
  let options;
  try {
    options = await read(args, root);
  } catch (error) {
    write(`${error.message}\n\n${USAGE}`);
    return 2;
  }
  if (options.help) {
    write(USAGE);
    return 0;
  }
  if (options.numbers.length === 0) {
    write('There are no lessons to check.');
    return 0;
  }

  const lessons = await Promise.all(options.numbers.map((number) => readLesson(root, number)));
  await check(lessons, options.update && ((...record) => writeRecord(root, ...record)));
  return report(lessons, { write, annotate });
}

async function read(args, root) {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      update: { type: 'boolean', default: false },
      since: { type: 'string' },
      shard: { type: 'string', default: '1/1' },
      help: { type: 'boolean', default: false },
    },
  });
  if (values.since && positionals.length > 0) throw new Error('Use --since or lessons, not both.');
  const all = await listLessons(root);
  if (all.length === 0) throw new Error('There are no lessons in src/lessons.');
  let numbers = all;
  if (values.since) numbers = await changedLessons(root, values.since);
  else if (positionals.length > 0) numbers = all.filter(isIn(positionals, all));
  return { ...values, numbers: numbers.filter(isInShard(values.shard)) };
}

function isInShard(shard) {
  const [, part, parts] = (/^(\d+)\/(\d+)$/.exec(shard) ?? []).map(Number);
  if (!(part >= 1 && part <= parts))
    throw new Error(`--shard takes 1/3 and the like, not ${shard}.`);
  // One of each few, because the examples are longer towards the end
  return (_, index) => index % parts === part - 1;
}

function isIn(ranges, all) {
  const limits = ranges.map((range) => {
    const [, first, last = first] = /^(\d+)(?:-(\d+))?$/.exec(range) ?? [];
    const contains = (number) => Number(first) <= number && number <= Number(last);
    if (!all.some(contains)) throw new Error(`There is no lesson ${range}.`);
    return contains;
  });
  return (number) => limits.some((contains) => contains(number));
}

/** Leaves in each lesson its `problems`, after recording what it gives if `save` is there. */
async function check(lessons, save) {
  for (const lesson of lessons) lesson.pairs = pair(lesson.fragments, lesson.entries);
  const pairs = lessons.flatMap((lesson) => lesson.pairs.filter(needsCompiling));
  const answers = await compile(pairs.map(({ fragment, entry }) => ({ ...entry, ...fragment })));
  const answerOf = new Map(pairs.map(({ fragment }, index) => [fragment, answers[index]]));
  const answerTo = ({ fragment }) => answerOf.get(fragment);

  if (save) {
    for (const lesson of lessons) {
      const examples = recordOf(lesson.pairs, answerTo);
      await save(lesson, examples);
      lesson.pairs = pair(lesson.fragments, examples);
      lesson.missing = [];
      lesson.uncovered = [];
    }
  }

  const programs = lessons.flatMap((lesson) =>
    lesson.programs.map((program) => ({ ...program, examples: lesson.fragments })),
  );
  const failures = (await runPrograms(programs)).values();
  for (const lesson of lessons) {
    lesson.problems = [
      ...lesson.missing.map((file) => ({
        file,
        message: 'it is one of its sources and is not there',
      })),
      ...problemsOf(lesson.pairs, answerTo),
      ...lesson.programs.flatMap(({ file }) =>
        failures.next().value.map((message) => ({ file, message })),
      ),
    ];
  }
}

function report(lessons, { write, annotate }) {
  const say = (
    level,
    { number, folder },
    { file = `${folder}/expected.json`, line, name, message },
  ) => {
    const where = line ? `${file}:${line}` : file;
    const text = `lesson ${number}${name ? `, ${name}` : ''}: ${message}`;
    write(`${where}: ${text}`);
    if (!annotate || !level) return;
    const escaped = text.replaceAll('%', '%25').replaceAll('\n', '%0A');
    write(`::${level} file=${file}${line ? `,line=${line}` : ''}::${escaped}`);
  };

  for (const lesson of lessons) {
    for (const problem of knownErrors(lesson)) say(undefined, lesson, problem);
  }
  for (const lesson of lessons) {
    for (const file of lesson.uncovered) {
      const message = `it has C++ that nobody checks yet: \`--update ${lesson.number}\` adds it`;
      say('warning', lesson, { file, message });
    }
    for (const problem of lesson.problems) say('error', lesson, problem);
  }

  write(summary(lessons));
  const count = lessons.reduce((sum, { problems }) => sum + problems.length, 0);
  if (count === 0) return 0;
  write(
    `${plural(count, 'problem')}. If a change is right, record it: node tools/cpp/check.mjs --update <lesson>`,
  );
  return 1;
}

function knownErrors({ pairs }) {
  return pairs
    .filter(({ fragment, entry }) => fragment && isKnownError(entry))
    .map(({ fragment, entry }) => {
      const error = entry.gcc === 'ok' ? entry.clang : entry.gcc;
      const [, line = 1] = /^(\d+): /.exec(error) ?? [];
      return {
        file: fragment.file,
        line: fragment.lines[line - 1],
        name: fragment.name,
        message: `known error: ${error}`,
      };
    });
}

function isKnownError(entry) {
  return entry?.kind === 'complete' && !(entry.gcc === 'ok' && entry.clang === 'ok');
}

function summary(lessons) {
  const examples = lessons.flatMap(({ pairs }) => pairs.filter(({ fragment }) => fragment));
  const count = (matches) => examples.filter(({ entry }) => matches(entry ?? {})).length;
  const known = count(isKnownError);
  const compile = count(({ kind }) => kind === 'complete') - known;
  const programs = lessons.reduce((sum, lesson) => sum + lesson.programs.length, 0);
  return [
    `${plural(lessons.length, 'lesson')} and ${plural(examples.length, 'example')}: `,
    `${compile} ${compile === 1 ? 'compiles' : 'compile'}, `,
    `${known} ${known === 1 ? 'has an error of its own' : 'have errors of their own'}, `,
    `${plural(
      count(({ kind }) => kind === 'snippet'),
      'snippet',
    )}, `,
    `${plural(
      count(({ kind }) => kind === 'deliberate-error'),
      'deliberate error',
    )}, `,
    `${count(({ kind }) => kind === 'other-language')} in another language. `,
    `${plural(programs, 'program')} run.`,
  ].join('');
}

function plural(count, noun) {
  return `${count} ${noun}${count === 1 ? '' : 's'}`;
}
