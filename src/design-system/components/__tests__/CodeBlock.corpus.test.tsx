// Every example of the 120 lessons goes through the component and has to come out as it was written
import fs from 'fs';
import path from 'path';
import { render, screen } from '@testing-library/react';
import ts from 'typescript';
import { AppProvider } from '../../../context/AppContext';
import { CodeBlockComponent as CodeBlock } from '../CodeBlock';

const lessonsDir = path.resolve(__dirname, '../../../lessons');

/** Things that C++ has and the text, the styles and the TypeScript of a lesson do not. */
const cppSigns = [
  /^\s*\/\//m,
  /#include\s*[<"]/,
  /\bstd::\w/,
  /\bint\s+main\s*\(/,
  /\b(?:nullptr|constexpr|noexcept|alignof|alignas)\b|\b(?:static|const|reinterpret|dynamic)_cast\b/,
  /^\s*(?:template\s*<|(?:class|struct|union|enum)\s+\w+|delete(?:\[\])?\s+\w)/m,
  /^\s*(?:const\s+)?(?:int|void|bool|char|auto|float|double|size_t)\b[^;{}'"]*[;{(]/m,
];

/** The value of a template. In its holes goes the first text they can take or, if there is none, their source. */
function textOf(node: ts.StringLiteralLike | ts.TemplateExpression, file: ts.SourceFile): string {
  if (ts.isStringLiteralLike(node)) return node.text;
  return node.templateSpans.reduce((text, { expression, literal }) => {
    const choice = ts.isConditionalExpression(expression) ? expression.whenTrue : expression;
    const hole = ts.isStringLiteralLike(choice) ? choice.text : expression.getText(file);
    return text + hole + literal.text;
  }, node.head.text);
}

function fragmentsOf(fileName: string): string[] {
  const source = fs.readFileSync(path.join(lessonsDir, fileName), 'utf8');
  const file = ts.createSourceFile(
    fileName,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const fragments: string[] = [];
  const visit = (node: ts.Node): void => {
    // The styles of a lesson are templates too, but with a tag in front
    if (ts.isTaggedTemplateExpression(node)) return;
    if (ts.isStringLiteralLike(node) || ts.isTemplateExpression(node)) {
      const text = textOf(node, file);
      if (text.includes('\n') && cppSigns.some((sign) => sign.test(text))) fragments.push(text);
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return fragments;
}

const lessons = fs
  .readdirSync(lessonsDir)
  .filter((name) => /^Lesson\d+_.+\.tsx$/.test(name))
  .map((name): [string, string[]] => [name, fragmentsOf(name)]);

describe('the code of the lessons', () => {
  it('is found by the parser', () => {
    expect(lessons).toHaveLength(120);
    expect(lessons.flatMap(([, fragments]) => fragments).length).toBeGreaterThanOrEqual(500);
  });

  it.each(lessons.filter(([, fragments]) => fragments.length > 0))(
    'is shown as it was written in %s',
    (_name, fragments) => {
      for (const fragment of fragments) {
        const { unmount } = render(<CodeBlock code={fragment} />, { wrapper: AppProvider });
        expect(screen.getByRole('code', { hidden: true }).textContent).toBe(fragment);
        unmount();
      }
    },
    120_000,
  );
});
