import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { findFragments } from './fragments.mjs';

const file = 'src/lessons/Lesson07_ConstPointers.tsx';
const find = (...lines) => findFragments([{ file, source: lines.join('\n') }]);

describe('findFragments', () => {
  it('finds the C++ of keys, cases, functions, children and attributes, in order', () => {
    const fragments = find(
      'const examples = {',
      "  'safe-delete': { code: `int* p = new int;\ndelete p;` },",
      '};',
      'function getExample(kind) {',
      '  switch (kind) {',
      "    case 'null pointer':",
      '      return `int* p = nullptr;\nif (p) *p = 1;`;',
      '  }',
      '  return `std::string s;\nint n = 1;`;',
      '}',
      'const page = (',
      '  <>',
      '    <CodeBlock>{`int a = 1;\nint* p = &a;`}</CodeBlock>',
      '    <CodeBlock code={`int b = 1;\nint& r = b;`} />',
      '  </>',
      ');',
    );

    assert.deepEqual(
      fragments.map(({ name, text }) => [name, text]),
      [
        ['safe-delete', 'int* p = new int;\ndelete p;'],
        ['null-pointer', 'int* p = nullptr;\nif (p) *p = 1;'],
        ['getExample', 'std::string s;\nint n = 1;'],
        ['example', 'int a = 1;\nint* p = &a;'],
        ['example-2', 'int b = 1;\nint& r = b;'],
      ],
    );
  });

  it('leaves out styles, prose and code of one line', () => {
    assert.deepEqual(
      find(
        'const Box = styled.div`\n  color: red;\n  margin: 0;\n`;',
        "const line = 'int* p = nullptr;';",
        'const prose = `A pointer holds an address\nand it can be null.`;',
        'const page = <style>{`\n  p { color: red; }\n  a { color: blue; }\n`}</style>;',
      ),
      [],
    );
  });

  it('knows the line of the file where each line of the example starts', () => {
    const [template, string, raw] = find(
      '',
      'const a = `int x = 1;',
      String.raw`std::cout << "a\\n";`,
      String.raw`int y = 2;\nint z = 3;`,
      'int w = 4;`;',
      String.raw`const b = "int* p = new int;\ndelete p;\n";`,
      `const c = String.raw\`std::cout << "a\\n" << \${n};`,
      'std::cout << "b\\n";`;',
    );

    assert.equal(
      template.text,
      [
        'int x = 1;',
        String.raw`std::cout << "a\n";`,
        'int y = 2;',
        'int z = 3;',
        'int w = 4;',
      ].join('\n'),
    );
    assert.deepEqual(template.lines, [2, 3, 4, 4, 5]);
    assert.deepEqual(string.lines, [6, 6, 6]);
    assert.equal(raw.text, `std::cout << "a\\n" << \${n};\nstd::cout << "b\\n";`);
    assert.deepEqual(raw.lines, [7, 8]);
  });

  it('joins the examples written as a list of lines', () => {
    const [fragment] = find(
      'const page = (',
      '  <CodeBlock>{[',
      "    'int* p = new int;',",
      "    '',",
      "    'delete p;',",
      "  ].join('\\n')}</CodeBlock>",
      ');',
    );

    assert.equal(fragment.text, 'int* p = new int;\n\ndelete p;');
    assert.deepEqual(fragment.lines, [3, 4, 5]);
  });

  it('gives both texts of an example that is written in two languages', () => {
    const fragments = find(
      `const a = \`// \${lang === 'en' ? 'Free it' : 'Libéralo'}`,
      `delete p; // \${lang === 'en' ? 'now' : 'ya'}\`;`,
      `const b = { a: \`delete q; // \${lang === 'en' ? 'now' : 'ya'}\nq = nullptr;\` };`,
    );

    assert.deepEqual(
      fragments.map(({ name, text }) => [name, text]),
      [
        ['a', '// Free it\ndelete p; // now'],
        ['a-translated', '// Libéralo\ndelete p; // ya'],
        ['a-2', 'delete q; // now\nq = nullptr;'],
        ['a-2-translated', 'delete q; // ya\nq = nullptr;'],
      ],
    );
  });

  it('leaves in sight the part that only the page knows', () => {
    const [fragment, ...others] = find(
      `const a = \`std::vector<\${\n  type\n}> v;\n\${full ? 'v.clear();' : ''}\nv.size();\`;`,
    );

    assert.equal(
      fragment.text,
      `std::vector<\${type}> v;\n\${full ? 'v.clear();' : ''}\nv.size();`,
    );
    assert.deepEqual(fragment.lines, [1, 4, 5]);
    assert.deepEqual(others, []);
  });

  it('tells apart the examples of a lesson that several files share', () => {
    const source = 'export const code = `int a = 1;\nint* p = &a;`;';
    const fragments = findFragments([
      { file, source },
      { file: 'src/catalog/content/007.ts', source },
    ]);

    assert.deepEqual(
      fragments.map(({ name, file }) => [name, file]),
      [
        ['example', file],
        ['example-2', 'src/catalog/content/007.ts'],
      ],
    );
  });
});
