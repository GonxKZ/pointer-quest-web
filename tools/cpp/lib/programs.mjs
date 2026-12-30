import { access } from 'node:fs/promises';
import path from 'node:path';

import { runJobs } from './container.mjs';

const CHECKS = ['memory', 'threads'];
const LIBRARIES = '-lgmock -lgtest -lbenchmark -lnuma -lsqlite3';
const COMPILE_SECONDS = 120;
const TIMED_OUT = 124;
const KILLED = 137;
const EXPECTS = /^\/\/ Expects: (.+)$/m;
const COMPILE_ERROR = /^\S+:\d+:\d+: (?:fatal )?error: .*$|undefined reference to .*$/m;
// From the one that says most to the one that says least.
const FAULTS = [
  /SUMMARY: \w+: .*$/m,
  /^.* runtime error: .*$/m,
  /Assertion .*$/m,
  /terminate called .*$/m,
  /ERROR: \w+: [\w-]+/,
];

/**
 * Compiles each program and runs it twice, once to look for errors of memory and undefined behaviour
 * and once for errors between threads, because the compiler does not look for all of them at a time.
 *
 * A program takes the code of its lesson with `#include "lesson/<name of the example>.cpp"`. If the
 * example is a whole program, nothing else is needed.
 *
 * A program that is there to show a fault says it in a line, `// Expects: data race`, and has to end
 * badly with that text in one of the two runs. After a fault like that the other can do anything.
 *
 * @param {{ file: string, source: string, examples: object[] }[]} programs
 * @returns {Promise<string[][]>} What is wrong with each one.
 */
export async function runPrograms(programs, { seconds = 60 } = {}) {
  const jobs = programs.flatMap(({ file, source, examples }) =>
    CHECKS.map((check) => ({
      files: {
        'program.cpp': `#line 1 "${file}"\n${source}`,
        ...Object.fromEntries(
          examples.map(({ name, file: lesson, text, lines }) => [
            `lesson/${name}.cpp`,
            `#line ${lines[0]} "${lesson}"\n${text}\n`,
          ]),
        ),
      },
      command: [
        `g++-15 @/opt/cpp/common.flags @/opt/cpp/${check}.flags -include /opt/cpp/prelude.h -I. ` +
          `-fno-diagnostics-show-caret program.cpp -o program ${LIBRARIES} || exit`,
        'export ASAN_OPTIONS=detect_stack_use_after_return=1',
        `exec timeout --kill-after=2 ${seconds} ./program`,
      ].join('\n'),
      seconds: COMPILE_SECONDS + seconds + 5,
    })),
  );
  const ended = await runJobs(
    jobs,
    async ({ status, output, folder }) => ({
      status,
      output,
      compiled: await exists(path.join(folder, 'program')),
    }),
    { apart: true },
  );
  return programs.map(({ source }, index) =>
    problemsOf(EXPECTS.exec(source)?.[1], ended.slice(CHECKS.length * index), seconds),
  );
}

function problemsOf(expected, [memory, threads], seconds) {
  if (!memory.compiled || !threads.compiled) {
    const { output, status } = memory.compiled ? threads : memory;
    return [
      `it does not compile: ${COMPILE_ERROR.exec(output)?.[0] ?? `status ${status}\n${output}`}`,
    ];
  }
  const runs = [memory, threads];
  const faults = runs.flatMap((ended, index) =>
    ended.status === 0 ? [] : [`${CHECKS[index]} check: ${reasonOf(ended, seconds)}`],
  );
  if (!expected) return faults;
  const isShown = runs.some(({ status, output }) => status !== 0 && output.includes(expected));
  return isShown ? [] : [`it expects "${expected}" and no check says it`, ...faults];
}

function reasonOf({ status, output }, seconds) {
  if (status === TIMED_OUT) return `it did not end in ${seconds} seconds`;
  const fault = FAULTS.map((pattern) => pattern.exec(output)?.[0]).find(Boolean);
  if (fault) return fault;
  if (status === KILLED)
    return 'it was killed for taking too much memory or for not ending in time';
  return `status ${status}: ${output.trim().slice(-200)}`;
}

function exists(file) {
  return access(file).then(
    () => true,
    () => false,
  );
}
