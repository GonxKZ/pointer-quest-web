import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { fingerprint, pair, problemsOf, recordOf } from './record.mjs';

const file = 'src/lessons/Lesson07_ConstPointers.tsx';
const compiles = { ok: true };
const fails = (line, message, count = 1) => ({ ok: false, place: `${line}`, line, message, count });

const fragment = (name, text, line = 100) => ({
  name,
  file,
  text,
  lines: text.split('\n').map((_, index) => line + index),
});

const entry = (name, text, rest) => ({ name, hash: fingerprint(text), ...rest });

/** What the check says of one example, given what is recorded and what the compilers answer. */
function check(text, recorded, { gcc = compiles, clang = compiles, unused = [] } = {}) {
  const pairs = pair([fragment('example', text)], recorded ? [recorded] : []);
  return problemsOf(pairs, () => ({ gcc, clang, unused })).map(
    ({ line, message }) => `${line}: ${message}`,
  );
}

describe('problemsOf', () => {
  it('accepts an example that gives what is recorded', () => {
    const error = "2: 'y' was not declared in this scope";
    const cases = [
      [{ kind: 'complete', gcc: 'ok', clang: 'ok' }, {}],
      [
        { kind: 'complete', gcc: error, clang: 'ok' },
        { gcc: fails(2, "'y' was not declared in this scope") },
      ],
      [{ kind: 'other-language' }, {}],
    ];
    for (const [recorded, answers] of cases) {
      assert.deepEqual(
        check('int x;\ny = 1;', entry('example', 'int x;\ny = 1;', recorded), answers),
        [],
      );
    }
  });

  it('points at the line of the lesson that stopped compiling', () => {
    assert.deepEqual(
      check(
        'int x;\nint y\nint z;',
        entry('example', 'int x;\nint y;\nint z;', { kind: 'complete', gcc: 'ok', clang: 'ok' }),
        {
          gcc: fails(3, "expected initializer before 'int'"),
          clang: fails(2, "expected ';' after top level declarator"),
        },
      ),
      [
        "102: it compiled with GCC and now does not: expected initializer before 'int'",
        "101: it compiled with Clang and now does not: expected ';' after top level declarator",
      ],
    );
  });

  it('points at the start of the example when the compiler gives no line of it', () => {
    const nowhere = { ok: false, message: 'static assertion failed', count: 2 };
    const text = 'int x;\nint y;';
    const recorded = (gcc) => entry('example', text, { kind: 'complete', gcc, clang: 'ok' });

    assert.deepEqual(check(text, recorded('ok'), { gcc: nowhere }), [
      '100: it compiled with GCC and now does not: static assertion failed',
    ]);
    assert.deepEqual(
      check(text, recorded('static assertion failed (2 errors)'), { gcc: nowhere }),
      [],
    );
  });

  it('does not blame the lesson for the lines that go with the example', () => {
    const text = 'template <class T>\nvoid f(T);';
    const answer = { ok: false, place: 'uses 1', message: 'expected expression', count: 1 };
    const recorded = entry('example', text, {
      kind: 'complete',
      uses: ['f<'],
      gcc: 'uses 1: expected expression',
      clang: 'ok',
    });

    assert.deepEqual(check(text, recorded, { gcc: answer }), [
      '100: GCC does not accept line 1 of its `uses`: expected expression',
    ]);
  });

  it('asks to record an example that improves', () => {
    const recorded = entry('example', 'int x\nint y;', {
      kind: 'complete',
      gcc: "2: expected ';' before 'int'",
      clang: 'ok',
    });

    assert.deepEqual(check('int x;\nint y;', recorded), [
      "100: it compiles with GCC now, and the record still says \"2: expected ';' before 'int'\"",
    ]);
  });

  it('asks to record an example whose text changes, even if it gives the same', () => {
    const recorded = entry('example', 'int a;\nint b;', {
      kind: 'complete',
      gcc: 'ok',
      clang: 'ok',
    });

    assert.deepEqual(check('int a;\nint c;', recorded), ['100: its text is not the recorded one']);
  });

  it('asks what a new example that does not compile is', () => {
    assert.deepEqual(check('p->run();\nq->run();', undefined, { gcc: fails(1, 'no p') }), [
      '100: it is not recorded, and GCC does not compile it: no p',
    ]);
    assert.deepEqual(check('int a;\nint b;', undefined), ['100: it is not recorded']);
    assert.deepEqual(
      check(
        'p->run();\nq->run();',
        entry('example', 'p->run();\nq->run();', { gcc: '1: no p', clang: 'ok' }),
        { gcc: fails(1, 'no p') },
      ),
      ['100: its `kind` has to be complete, snippet, deliberate-error or other-language'],
    );
  });

  it('does not let a kind contradict the compilers', () => {
    const text = 'int a;\nint b;';
    const recorded = (kind) => entry('example', text, { kind, gcc: 'ok', clang: 'ok' });

    assert.deepEqual(check(text, recorded('snippet')), [
      '100: it is recorded as a snippet and it compiles on its own',
    ]);
    assert.deepEqual(check(text, recorded('deliberate-error')), [
      '100: it is recorded as a deliberate error and it compiles',
    ]);
  });

  it('expects a snippet to compile once it has its context', () => {
    const text = 'T* a;\nT* b;';
    const recorded = (gcc) =>
      entry('example', text, { kind: 'snippet', context: ['struct T;'], gcc, clang: 'ok' });

    assert.deepEqual(check(text, recorded('ok')), []);
    assert.deepEqual(check(text, recorded('2: no b'), { gcc: fails(2, 'no b') }), [
      '101: it has its `context` and GCC still does not compile it, so its `kind` is `complete`: no b',
    ]);
  });

  it('asks to use the templates that nobody uses', () => {
    const text = 'template <class T>\nvoid f(T);';

    assert.deepEqual(
      check(text, entry('example', text, { kind: 'complete', gcc: 'ok', clang: 'ok' }), {
        unused: [{ name: 'f', line: 2 }],
      }),
      ['101: nobody uses the template `f`, so its body is not checked: add a line to `uses`'],
    );
  });

  it('notices an example that is gone', () => {
    const pairs = pair([], [entry('old', 'int a;\nint b;', { kind: 'complete' })]);

    assert.deepEqual(
      problemsOf(pairs, () => assert.fail('there is nothing to compile')).map((p) => p.message),
      ['`old` is recorded and the lesson no longer has it'],
    );
  });
});

describe('recordOf', () => {
  const record = (fragments, entries, answers = { gcc: compiles, clang: compiles, unused: [] }) =>
    recordOf(pair(fragments, entries), () => answers);

  it('knows an example by its text when it moves or changes its name', () => {
    const recorded = entry('example', 'p->a();\np->b();', {
      kind: 'snippet',
      note: 'p comes from the previous example',
      gcc: '1: no p',
      clang: '1: no p',
    });
    const answers = { gcc: fails(1, 'no p'), clang: fails(1, 'no p'), unused: [] };

    assert.deepEqual(
      record(
        [fragment('example', 'p->z();\np->y();'), fragment('example-2', 'p->a();\np->b();', 300)],
        [recorded],
        answers,
      ),
      [
        {
          name: 'example',
          hash: fingerprint('p->z();\np->y();'),
          gcc: '1: no p',
          clang: '1: no p',
        },
        { ...recorded, name: 'example-2' },
      ],
    );
  });

  it('keeps what a person wrote about an example when its text changes', () => {
    const [updated] = record(
      [fragment('stack', 'template <class T> class Stack { T top; };\n// better')],
      [
        entry('stack', 'template <class T> class Stack { };\n', {
          kind: 'complete',
          note: 'why',
          uses: ['template class Stack<int>;'],
          gcc: '1: old',
          clang: 'ok',
        }),
      ],
    );

    assert.equal(updated.note, 'why');
    assert.deepEqual(updated.uses, ['template class Stack<int>;']);
    assert.equal(updated.gcc, 'ok');
  });

  it('calls complete what compiles, whatever it was before', () => {
    for (const kind of [undefined, 'snippet', 'other-language']) {
      const [updated] = record(
        [fragment('example', 'int a;\nint b;')],
        [entry('example', '[int a;]\n', { kind, gcc: '1: no', clang: '1: no' })],
      );
      assert.equal(updated.kind, 'complete');
    }
  });

  it('asks again whether a changed text is another language', () => {
    const [updated] = record(
      [fragment('example', 'int a\nint b;')],
      [entry('example', "['int a',\n'int b;']", { kind: 'other-language' })],
      { gcc: fails(2, 'no', 3), clang: fails(1, 'no'), unused: [] },
    );

    assert.deepEqual(updated, {
      name: 'example',
      hash: fingerprint('int a\nint b;'),
      gcc: '2: no (3 errors)',
      clang: '1: no',
    });
  });
});
