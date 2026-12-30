import { createHash } from 'node:crypto';

/**
 * What an example can be:
 * - `complete`: it has to compile. If its record says an error, the lesson has that error today.
 * - `snippet`: it needs something that the lesson does not show with it.
 * - `deliberate-error`: the lesson shows it because it does not compile.
 * - `other-language`: it is not C++, so nobody compiles it.
 */
const KINDS = ['complete', 'snippet', 'deliberate-error', 'other-language'];
const COMPILERS = { gcc: 'GCC', clang: 'Clang' };
const NOT_OF_THE_LESSON = /^(uses|context) (\d+)$/;

export function fingerprint(text) {
  return createHash('sha256').update(text).digest('hex').slice(0, 16);
}

/**
 * Pairs the examples of a lesson with what is recorded of them: first by their text, which does not
 * depend on where they are, and then by their name, for the ones whose text has changed.
 */
export function pair(fragments, entries) {
  const left = [...entries];
  const take = (matches) => {
    const index = left.findIndex(matches);
    return index < 0 ? undefined : left.splice(index, 1)[0];
  };
  const pairs = fragments.map((fragment) => {
    const hash = fingerprint(fragment.text);
    return { fragment, entry: take((entry) => entry.hash === hash), changed: false };
  });
  for (const each of pairs) {
    if (each.entry) continue;
    each.entry = take((entry) => entry.name === each.fragment.name);
    each.changed = true;
  }
  return [...pairs, ...left.map((entry) => ({ entry }))];
}

export function needsCompiling({ fragment, entry, changed }) {
  return Boolean(fragment) && (changed || entry.kind !== 'other-language');
}

/** Every difference between what is recorded and what the compilers answer, which is a failure. */
export function problemsOf(pairs, answerTo) {
  return pairs.flatMap((each) => {
    const { fragment, entry } = each;
    if (!fragment) {
      return { message: `\`${entry.name}\` is recorded and the lesson no longer has it` };
    }
    if (!needsCompiling(each)) return [];
    const { name, file, lines } = fragment;
    return compare(each, answerTo(each)).map(({ line = 1, message }) => ({
      name,
      file,
      line: lines[line - 1],
      message,
    }));
  });
}

function compare({ entry, changed }, answer) {
  if (!entry) return [newExample(answer)];

  const problems = [
    ...Object.keys(COMPILERS).flatMap((compiler) =>
      compareAnswer(COMPILERS[compiler], entry[compiler], answer[compiler]),
    ),
    ...compareKind(entry, answer),
    ...answer.unused.map(({ name, line }) => ({
      line,
      message: `nobody uses the template \`${name}\`, so its body is not checked: add a line to \`uses\``,
    })),
  ];
  if (changed && problems.length === 0)
    problems.push({ message: 'its text is not the recorded one' });
  return problems;
}

function compareKind({ kind, context }, answer) {
  if (!KINDS.includes(kind)) {
    const kinds = `${KINDS.slice(0, -1).join(', ')} or ${KINDS.at(-1)}`;
    return [{ message: `its \`kind\` has to be ${kinds}` }];
  }
  const compiler = whoRejects(answer);
  if (!compiler) {
    if (kind === 'deliberate-error')
      return [{ message: 'it is recorded as a deliberate error and it compiles' }];
    if (kind === 'snippet' && !context)
      return [{ message: 'it is recorded as a snippet and it compiles on its own' }];
    return [];
  }
  const { line, message } = answer[compiler];
  if (kind !== 'snippet' || !context || !line) return [];
  const who = COMPILERS[compiler];
  return [
    {
      line,
      message: `it has its \`context\` and ${who} still does not compile it, so its \`kind\` is \`complete\`: ${message}`,
    },
  ];
}

function whoRejects(answer) {
  return Object.keys(COMPILERS).find((compiler) => !answer[compiler].ok);
}

function newExample(answer) {
  const compiler = whoRejects(answer);
  if (!compiler) return { message: 'it is not recorded' };
  const { line, message } = answer[compiler];
  return {
    line,
    message: `it is not recorded, and ${COMPILERS[compiler]} does not compile it: ${message}`,
  };
}

function compareAnswer(compiler, recorded, answer) {
  const [, field, number] = NOT_OF_THE_LESSON.exec(answer.place) ?? [];
  if (field) {
    const where = `line ${number} of its \`${field}\``;
    return [{ message: `${compiler} does not accept ${where}: ${answer.message}` }];
  }
  const now = describe(answer);
  if (now === recorded) return [];
  if (recorded === 'ok') {
    const { line, message } = answer;
    return [{ line, message: `it compiled with ${compiler} and now does not: ${message}` }];
  }
  if (answer.ok) {
    return [
      { message: `it compiles with ${compiler} now, and the record still says "${recorded}"` },
    ];
  }
  return [
    { line: answer.line, message: `${compiler} says "${now}", and the record "${recorded}"` },
  ];
}

function describe({ ok, place, message, count }) {
  if (ok) return 'ok';
  return `${place ? `${place}: ` : ''}${message}${count > 1 ? ` (${count} errors)` : ''}`;
}

/**
 * The record that matches what the compilers answer today. What a person wrote about an example
 * stays, and what only a person can say of a new one is left out, for the check to ask for it.
 */
export function recordOf(pairs, answerTo) {
  return pairs
    .filter(({ fragment }) => fragment)
    .map((each) => {
      const { fragment, entry, changed } = each;
      const { name } = fragment;
      const hash = fingerprint(fragment.text);
      if (!needsCompiling(each)) return { ...entry, name, hash };

      const answer = answerTo(each);
      const gcc = describe(answer.gcc);
      const clang = describe(answer.clang);
      const { note, context, uses } = entry ?? {};
      let kind = entry?.kind;
      if (gcc === 'ok' && clang === 'ok') {
        if (kind !== 'deliberate-error' && !context) kind = 'complete';
      } else if (changed && kind === 'other-language') {
        kind = undefined;
      }
      return withoutGaps({ name, hash, kind, note, context, uses, gcc, clang });
    });
}

function withoutGaps(object) {
  return Object.fromEntries(Object.entries(object).filter(([, value]) => value !== undefined));
}
