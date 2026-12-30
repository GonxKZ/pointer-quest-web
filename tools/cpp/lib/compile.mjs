import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { runJobs } from './container.mjs';
import { unusedTemplates } from './templates.mjs';

// Without a limit, the list of templates that lead to an error always gets to the example.
const COMMON = '@/opt/cpp/common.flags -fsyntax-only -ftemplate-backtrace-limit=0 example.cpp';
const COMMANDS = {
  gcc: `g++-15 ${COMMON} -include /opt/cpp/prelude.h -fno-diagnostics-show-caret`,
  clang:
    `clang++-21 ${COMMON} -include-pch /opt/cpp/prelude.pch -fno-caret-diagnostics ` +
    '-ferror-limit=0 -Xclang -ast-dump=json 2>&1 >tree.json',
};
const SECONDS = 120;
const INCLUDE = /^\s*#\s*include\b.*$/;
const ERROR = /^\S+:\d+:\d+: (?:fatal )?error: (.*)$/;
const PLACE = /^(lesson|uses|context):(\d+):/;

/**
 * What GCC and Clang say of each example. An example can be a file or the statements of a function,
 * and nobody has to say which: it is enough that it compiles as one of them.
 *
 * `line` counts from the start of the example, and is missing when the error is in the lines that go
 * with it or the compiler does not say. `unused` are the templates whose body nobody checks.
 *
 * @param {{ text: string, context?: string[], uses?: string[] }[]} examples
 * @returns {Promise<{ gcc: Answer, clang: Answer, unused: { name: string, line: number }[] }[]>}
 * @typedef {{ ok: true } | { ok: false, place?: string, line?: number, message: string, count: number }} Answer
 */
export async function compile(examples) {
  const readings = await read(examples, fileOf);
  const failed = [...examples.keys()].filter((index) => !readings[index].some(({ ok }) => ok));
  const others = await read(
    failed.map((index) => examples[index]),
    bodyOf,
  );
  failed.forEach((index, position) => {
    if (isBetter(others[position], readings[index])) readings[index] = others[position];
  });
  return readings.map(([gcc, { unused = [], ...clang }]) => ({ gcc, clang, unused }));
}

/** Whether a compiler goes further with a reading than with the other one, or finds less in it. */
function isBetter(reading, other) {
  const [reach, otherReach] = [reading, other].map((answers) =>
    Math.max(...answers.map((answer) => (answer.ok ? Infinity : answer.reach))),
  );
  if (reach !== otherReach) return reach > otherReach;
  const [errors, otherErrors] = [reading, other].map((answers) =>
    answers.reduce((total, { count = 0 }) => total + count, 0),
  );
  return errors < otherErrors;
}

/** What GCC and Clang say of some examples when `sourceOf` writes the file they compile. */
async function read(examples, sourceOf) {
  const questions = examples.flatMap((example) => {
    const { source, start } = sourceOf(example);
    return Object.keys(COMMANDS).map((compiler) => ({ example, compiler, source, start }));
  });
  const jobs = questions.map(({ compiler, source }) => ({
    files: { 'example.cpp': source },
    command: COMMANDS[compiler],
    seconds: SECONDS,
  }));
  const answers = await runJobs(jobs, async ({ status, output, folder }, index) => {
    if (status !== 0) return errorIn(output, status);
    const { example, compiler, source, start } = questions[index];
    if (compiler === 'gcc') return { ok: true };
    const tree = JSON.parse(await readFile(path.join(folder, 'tree.json'), 'utf8'));
    return { ok: true, unused: linesOf(unusedTemplates(tree), example, source, start) };
  });
  return examples.map((_, index) => answers.slice(2 * index, 2 * index + 2));
}

/** The lines of the example where some positions of the compiled file are. */
function linesOf(templates, example, source, start) {
  const bytes = Buffer.from(source);
  const last = example.text.split('\n').length;
  return templates
    .map(({ name, offset }) => ({
      name,
      line: bytes.subarray(0, offset).toString().split('\n').length - start,
    }))
    .filter(({ line }) => line >= 1 && line <= last)
    .sort((a, b) => a.line - b.line);
}

function fileOf({ text, context = [], uses = [] }) {
  const before = ['#line 1 "context"', ...context, '#line 1 "lesson"'].join('\n');
  return {
    source: [before, text, '#line 1 "uses"', ...uses, ''].join('\n'),
    start: before.split('\n').length,
  };
}

/** Inside a function there can be no `#include`, so they go first, each with its line number. */
function bodyOf({ text, context = [] }) {
  const lines = text.split('\n');
  const includes = lines.flatMap((line, index) =>
    INCLUDE.test(line) ? [`#line ${index + 1} "lesson"`, line] : [],
  );
  const statements = lines.map((line) => (INCLUDE.test(line) ? '' : line));
  return {
    source: [
      '#line 1 "context"',
      ...context,
      ...includes,
      'void lesson() {',
      '#line 1 "lesson"',
      ...statements,
      '}',
      '',
    ].join('\n'),
    start: 0,
  };
}

/** Reads the first error of a compiler, which is the one that the others usually come from. */
function errorIn(output, status) {
  const lines = output.split('\n');
  const errors = [...lines.keys()].filter((index) => ERROR.test(lines[index]));
  if (errors.length === 0) throw new Error(`A compiler ended with status ${status}:\n${output}`);

  const [first, second = lines.length] = errors;
  const [, message] = ERROR.exec(lines[first]);
  // The error can be inside a header. GCC says before it which line of the example asked for that,
  // and Clang says it after.
  const [own] = placesIn([lines[first]]);
  const others = placesIn(lines.slice(0, second));
  const place = own ?? others.find(isInLesson) ?? others[0];
  const line = place && isInLesson(place) ? place.line : undefined;
  const inLesson = placesIn(errors.map((index) => lines[index])).filter(isInLesson);
  return {
    ok: false,
    place: place && (line ? `${line}` : `${place.where} ${place.line}`),
    line,
    message,
    count: errors.length,
    reach: reachOf(place, inLesson),
  };
}

/** The first line of the example with an error, which is not always the line of the first error. */
function reachOf(place, inLesson) {
  if (!place) return 0;
  // The lines that go with the example are wrong, and not the example
  if (!isInLesson(place)) return Infinity;
  return Math.min(place.line, ...inLesson.map(({ line }) => line));
}

function isInLesson({ where }) {
  return where === 'lesson';
}

function placesIn(lines) {
  return lines.flatMap((text) => {
    const [, where, line] = PLACE.exec(text) ?? [];
    return where ? [{ where, line: Number(line) }] : [];
  });
}
