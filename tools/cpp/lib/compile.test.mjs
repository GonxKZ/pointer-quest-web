import assert from 'node:assert/strict';
import { before, describe, it } from 'node:test';

import { compile } from './compile.mjs';

const lines = (...text) => text.join('\n');

const stack = lines(
  '// Una pila: á, é, í, ó, ú',
  'template <class T> struct Stack {',
  '  T top;',
  '  void pop() { top.gone(); }',
  '};',
);

const examples = {
  program: { text: lines('#include <iostream>', '', 'int main() { std::cout << "hola\\n"; }') },
  statements: { text: lines('#include <memory>', 'int x = 5;', 'int* p = &x;', '*p = 6;') },
  semicolon: { text: lines('int x = 1;', 'int y = 2', 'int z = 3;') },
  lateError: { text: lines('int x = 5;', 'x = 6;', 'int y = z;', 'int w = v;') },
  insideTheLibrary: {
    text: lines('struct Hidden;', 'void f(Hidden* h) {', '  std::unique_ptr<Hidden> p(h);', '}'),
  },
  farInsideTheLibrary: {
    text: lines(
      'void f() {',
      '  std::pmr::monotonic_buffer_resource memory;',
      '  std::pmr::vector<std::pmr::vector<double>> rows(&memory);',
      '  rows.emplace_back(&memory);',
      '}',
    ),
  },
  header: { text: lines('#include <boost/any.hpp>', 'boost::any a;') },
  deferred: {
    text: lines(
      'class Pool {',
      '  void clear() { gone(); }',
      '  template <class T> class Block {};',
      '};',
      'int a = b;',
    ),
  },
  macro: {
    text: lines(
      '#define CHECK(p) VERIFY(p)',
      'template <class T> T twice(T x) { return x + x; }',
      'void f(int* p) { CHECK(p); }',
    ),
  },
  otherSystem: { text: lines('#ifdef _WIN32', '#include <intrin.h>', '#endif', 'int a = b;') },
  incomplete: { text: lines('widget.run();', 'widget.stop();') },
  completed: {
    text: lines('widget.run();', 'widget.stop();'),
    context: ['struct Widget { void run(); void stop(); };', 'Widget widget;'],
  },
  library: {
    text: lines('#include <gsl/gsl>', 'template <class T> T twice(T x) { return x + x; }'),
  },
  unused: { text: stack },
  used: { text: stack, uses: ['template struct Stack<int>;'] },
  wrongUse: { text: stack, uses: ['struct Top { void gone(); };', 'template struct Stak<Top>;'] },
  members: {
    text: lines(
      'template <class T> struct Out {',
      '  void a();',
      '  template <class U> void b(U);',
      '  struct In { void c() {} };',
      '};',
      'template <class T> void Out<T>::a() {}',
      'template <class T> template <class U> void Out<T>::b(U) {}',
      'template <class T> struct Out<T*> { void d() {} };',
      'template <> struct Out<char> { void e() {} };',
      'template <class T> constexpr int size = sizeof(T);',
      'class Plain {',
      '  template <class T> void hidden(T) {}',
      '  void f() { [](auto x) { return x; }(1); }',
      '};',
      'void g(auto) {}',
      'Out() -> Out<int>;',
      'Out<int> out;',
    ),
  },
  allUsed: {
    text: lines(
      'template <class T> struct Out {',
      '  union { T one; int two; };',
      '  void a();',
      '  template <class U> void b(U);',
      '};',
      'template <class T> void Out<T>::a() {}',
      'template <class T> template <class U> void Out<T>::b(U) {}',
      'class Plain {',
      '  template <class T> void hidden(T) {}',
      '};',
      'void g(auto) {}',
      'template <class T> void h(T) {}',
      'template <class T> int size = sizeof(T);',
      'template <class T> struct Task {',
      '  Task(std::function<void(T)> work = [](T) {}) {}',
      '};',
    ),
    uses: [
      'template struct Out<int>;',
      'template struct Task<int>;',
      'template struct Use<&Out<int>::b<long>, &Plain::hidden<int>, &g<int>>;',
      'template void h<int>(int);',
      'template int size<int>;',
    ],
  },
};

describe('compile', () => {
  let answers;

  before(async () => {
    const list = await compile(Object.values(examples));
    answers = Object.fromEntries(Object.keys(examples).map((name, index) => [name, list[index]]));
  });

  const says = (name) => {
    const { gcc, clang } = answers[name];
    return [gcc, clang].map(({ ok, place, message }) =>
      ok ? 'ok' : [place, message].filter(Boolean).join(': '),
    );
  };

  it('accepts a program, and also loose statements', () => {
    assert.deepEqual(says('program'), ['ok', 'ok']);
    assert.deepEqual(says('statements'), ['ok', 'ok']);
  });

  it('counts the lines of an error from the start of the example', () => {
    assert.deepEqual(says('semicolon'), [
      "3: expected ',' or ';' before 'int'",
      "2: expected ';' after top level declarator",
    ]);
    assert.equal(answers.semicolon.gcc.line, 3);
    assert.equal(answers.semicolon.gcc.count, 1);
  });

  it('says the error of the reading that goes further, as a file or as statements', () => {
    assert.deepEqual(says('lateError'), [
      "3: 'z' was not declared in this scope",
      "3: use of undeclared identifier 'z'",
    ]);
    assert.equal(answers.lateError.gcc.count, 2);
    // Inside a function, the first error would be that a class of a function has no templates
    assert.match(says('deferred')[0], /^2: 'gone' was not declared in this scope/);
  });

  it('reads an example in the same way with both compilers', () => {
    // GCC blames the line of the macro, and as statements it would get to the second line
    assert.deepEqual(says('macro'), [
      "1: 'VERIFY' was not declared in this scope",
      "3: use of undeclared identifier 'VERIFY'",
    ]);
  });

  it('does not count on a reading when the compiler does not say where it stops', () => {
    // As statements the header is always included, and the one of Clang asks for another inside it
    assert.deepEqual(says('otherSystem'), [
      "4: 'b' was not declared in this scope",
      "4: use of undeclared identifier 'b'",
    ]);
  });

  it('looks for the line of the example when the error is inside a header', () => {
    assert.deepEqual(says('insideTheLibrary'), [
      "3: invalid application of 'sizeof' to incomplete type 'Hidden'",
      "3: invalid application of 'sizeof' to an incomplete type 'Hidden'",
    ]);
    assert.deepEqual(says('header'), [
      '1: boost/any.hpp: No such file or directory',
      "1: 'boost/any.hpp' file not found",
    ]);
  });

  it('gives the error without a line when the compiler does not say it', () => {
    const [gcc, clang] = says('farInsideTheLibrary');
    assert.equal(
      gcc,
      '4: static assertion failed: construction with an allocator must be possible if uses_allocator is true',
    );
    assert.match(clang, /^static assertion failed due to requirement /);
    assert.equal(answers.farInsideTheLibrary.clang.line, undefined);
  });

  it('puts the context before the example', () => {
    assert.deepEqual(says('incomplete'), [
      "1: 'widget' was not declared in this scope",
      "1: use of undeclared identifier 'widget'",
    ]);
    assert.deepEqual(says('completed'), ['ok', 'ok']);
  });

  it('finds the errors of a template when something uses it', () => {
    assert.deepEqual(says('unused'), ['ok', 'ok']);
    assert.deepEqual(answers.unused.unused, [{ name: 'Stack', line: 2 }]);
    assert.deepEqual(says('used'), [
      "4: request for member 'gone' in '((Stack<int>*)this)->Stack<int>::top', which is of non-class type 'int'",
      "4: member reference base type 'int' is not a structure or union",
    ]);
  });

  it('says when the error is in the lines that use it', () => {
    const [gcc, clang] = says('wrongUse');
    assert.match(gcc, /^uses 2: 'Stak' is not a class template/);
    assert.match(clang, /^uses 2: /);
    assert.equal(answers.wrongUse.gcc.line, undefined);
  });

  it('lists the bodies that no compiler has had to check', () => {
    assert.deepEqual(says('members'), ['ok', 'ok']);
    assert.deepEqual(answers.members.unused, [
      { name: 'Out::In::c', line: 4 },
      { name: 'Out::a', line: 6 },
      { name: 'Out::b', line: 7 },
      { name: 'Out', line: 8 },
      { name: 'size', line: 10 },
      { name: 'Plain::hidden', line: 12 },
      { name: 'g', line: 15 },
    ]);
    assert.deepEqual(says('allUsed'), ['ok', 'ok']);
    assert.deepEqual(answers.allUsed.unused, []);
    assert.deepEqual(answers.library.unused, [{ name: 'twice', line: 2 }]);
  });
});
