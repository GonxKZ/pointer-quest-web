import { useState, type ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppProvider, useApp } from '../../../context/AppContext';
import { CodeBlockComponent as CodeBlock } from '../CodeBlock';

function SpanishButton() {
  const { dispatch } = useApp();
  return (
    <button onClick={() => dispatch({ type: 'CHANGE_LANGUAGE', payload: 'es' })}>Español</button>
  );
}

function App({ children }: { children: ReactNode }) {
  return (
    <AppProvider>
      <SpanishButton />
      {children}
    </AppProvider>
  );
}

const show = (block: ReactNode) => render(block, { wrapper: App });

/** The colour of the piece that has exactly this text. */
const colourOf = (text: string) =>
  getComputedStyle(screen.getByText((_, element) => element?.textContent === text)).color;

describe('CodeBlock colours', () => {
  it('tells apart the kinds of C++ text, each one in a single piece', () => {
    show(
      <CodeBlock
        code={`#include <memory>
/* two
lines */
constexpr const char* url = "https://a.b"; // "quoted"
auto big = 1'000'000;
char quote = '\\'';
auto raw = R"x(a "b" // c)x";
int hex = 0xFFu;`}
      />,
    );
    const [directive, header, block, keyword, string, line] = [
      '#include',
      '<memory>',
      '/* two\nlines */',
      'constexpr',
      '"https://a.b"',
      '// "quoted"',
    ].map(colourOf);

    expect(line).toBe(block);
    expect([header, colourOf("'\\''"), colourOf('R"x(a "b" // c)x"')]).toEqual([
      string,
      string,
      string,
    ]);
    expect(colourOf("1'000'000")).toBe(colourOf('0xFFu'));
    expect(new Set([directive, block, keyword, string, colourOf('0xFFu')]).size).toBe(5);
  });

  it('does not take a part of a word for a keyword or a number', () => {
    show(<CodeBlock code="printf(interval, newest, x86_64, diseñoint);" />);
    expect(screen.getByText('printf(interval, newest, x86_64, diseñoint);')).toBeInTheDocument();
    for (const part of ['int', 'new', '86', '64']) {
      expect(screen.queryByText(part)).not.toBeInTheDocument();
    }
  });

  it('leaves a comment and a string without end coloured or plain, but complete', () => {
    const code = '"never closed\n/* neither\nint x;';
    show(<CodeBlock code={code} />);
    expect(screen.getByRole('code')).toHaveTextContent('"never closed /* neither int x;');
    expect(screen.queryByText('int')).not.toBeInTheDocument();
  });

  it('does not colour what is not C or C++', () => {
    show(<CodeBlock language="bash" code="for new in *; do echo $new; done" />);
    expect(screen.getByText('for new in *; do echo $new; done')).toBeInTheDocument();
    expect(screen.queryByText('for')).not.toBeInTheDocument();
    expect(screen.queryByText('new')).not.toBeInTheDocument();
  });
});

describe('CodeBlock name and keyboard', () => {
  it('takes its name from the title, from the file or from the language', async () => {
    const { rerender } = show(<CodeBlock title="Swap" filename="swap.cpp" code="int x;" />);
    expect(screen.getByRole('group', { name: 'Swap' })).toBeInTheDocument();
    expect(screen.getByText('swap.cpp')).toBeInTheDocument();
    rerender(<CodeBlock filename="swap.cpp" code="int x;" />);
    expect(screen.getByRole('group', { name: 'swap.cpp' })).toBeInTheDocument();
    rerender(<CodeBlock code="int x;" />);
    expect(screen.getByRole('group', { name: 'C++ code' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Español' }));
    expect(screen.getByRole('group', { name: 'Código C++' })).toBeInTheDocument();
  });

  it('is a stop of the keyboard only when there is something to scroll', async () => {
    const { ResizeObserver: original } = window;
    let width = 600;
    // There is no layout here, so the sizes and the call after the first layout are given by hand
    const sizes = {
      scrollWidth: { configurable: true, get: () => width },
      clientWidth: { configurable: true, get: () => 600 },
    };
    const before = Object.fromEntries(
      Object.keys(sizes).map((key) => [
        key,
        Object.getOwnPropertyDescriptor(Element.prototype, key)!,
      ]),
    );
    Object.defineProperties(Element.prototype, sizes);
    window.ResizeObserver = class {
      constructor(private callback: ResizeObserverCallback) {}
      observe() {
        this.callback([], this);
      }
      unobserve() {}
      disconnect() {}
    };
    function Editable() {
      const [code, setCode] = useState('int x;');
      return <CodeBlock title="Swap" code={code} editable onEdit={setCode} />;
    }
    try {
      show(<Editable />);
      expect(screen.getByRole('group')).not.toHaveAttribute('tabindex');
      await userEvent.click(screen.getByRole('button', { name: 'Edit: Swap' }));
      width = 900;
      await userEvent.click(screen.getByRole('button', { name: 'Save: Swap' }));
      expect(screen.getByRole('group')).toHaveAttribute('tabindex', '0');
    } finally {
      Object.defineProperties(Element.prototype, before);
      window.ResizeObserver = original;
    }
  });

  it('keeps the line numbers away from what is read and copied', () => {
    show(<CodeBlock code={'int a;\nint b;\n'} />);
    expect(screen.getByRole('code').textContent).toBe('int a;\nint b;\n');
    // The last line break ends the second line: there is no third one
    expect(screen.getByText('1 2')).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('CodeBlock actions', () => {
  it('copies the code as it was written and says so in the language of the application', async () => {
    const user = userEvent.setup();
    const code = 'int main() {\n\treturn 0; // <done> & "over"\n}\n';
    show(<CodeBlock title="Main" code={code} />);
    await user.click(screen.getByRole('button', { name: 'Copy: Main' }));
    expect(await screen.findByText('Copied')).toBeInTheDocument();
    expect(await navigator.clipboard.readText()).toBe(code);

    await user.click(screen.getByRole('button', { name: 'Español' }));
    expect(screen.getByRole('button', { name: 'Copiar: Main' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Copiado');
  });

  it('says that it could not copy when the browser does not let it', async () => {
    const user = userEvent.setup();
    navigator.clipboard.writeText = () => Promise.reject(new Error('not allowed'));
    show(<CodeBlock code="int x;" />);
    await user.click(screen.getByRole('button', { name: /^Copy/ }));
    expect(await screen.findByText('Could not copy')).toBeInTheDocument();
  });

  it('edits the code that it shows at that moment', async () => {
    const user = userEvent.setup();
    const saved: string[] = [];
    function Editable() {
      const [code, setCode] = useState('int a;');
      const save = (edited: string) => {
        saved.push(edited);
        setCode(edited);
      };
      return <CodeBlock title="Edited" code={code} editable onEdit={save} />;
    }
    show(<Editable />);
    for (const addition of [' // one', ' // two']) {
      await user.click(screen.getByRole('button', { name: 'Edit: Edited' }));
      await user.type(screen.getByRole('textbox', { name: 'Edited' }), addition);
      await user.click(screen.getByRole('button', { name: 'Save: Edited' }));
    }
    expect(saved).toEqual(['int a; // one', 'int a; // one // two']);
    expect(screen.getByRole('code').textContent).toBe('int a; // one // two');
  });
});

describe('CodeBlock notes', () => {
  it('writes each note next to the number of its line, out of the code', async () => {
    show(
      <CodeBlock
        code={'int* p = new int;\ndelete p;\ndelete p;'}
        highlightLines={[1]}
        annotations={[
          { line: 1, content: 'It lives in the heap' },
          { line: 3, content: 'It was already freed', type: 'error' },
        ]}
      />,
    );
    const notes = () => screen.getAllByRole('listitem').map((note) => note.textContent);
    expect(notes()).toEqual([
      'Line 1: It lives in the heap',
      'Line 3, error: It was already freed',
    ]);
    expect(screen.getByRole('code').textContent).toBe('int* p = new int;\ndelete p;\ndelete p;');
    await userEvent.click(screen.getByRole('button', { name: 'Español' }));
    expect(notes()[0]).toBe('Línea 1: It lives in the heap');
  });
});
