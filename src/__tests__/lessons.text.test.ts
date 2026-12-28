import fs from 'fs';
import path from 'path';
import ts from 'typescript';

const lessonsDir = path.resolve(__dirname, '../lessons');
const escapedQuote = /\\['"]/;

/** JSX text has no escape sequences, so a \' written there reaches the screen as two characters. */
function escapedQuotesOnScreen(fileName: string): string[] {
  const code = fs.readFileSync(path.join(lessonsDir, fileName), 'utf8');
  if (!escapedQuote.test(code)) return [];

  const found: string[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isJsxText(node) && escapedQuote.test(node.text)) found.push(`${fileName}: ${node.text.trim()}`);
    ts.forEachChild(node, visit);
  };
  visit(ts.createSourceFile(fileName, code, ts.ScriptTarget.Latest, false, ts.ScriptKind.TSX));
  return found;
}

describe('text of the lessons', () => {
  const lessons = fs.readdirSync(lessonsDir).filter((name) => /^Lesson\d+_.+\.tsx$/.test(name));

  it('shows no backslash in front of a quote in any of the 120', () => {
    expect(lessons).toHaveLength(120);
    expect(lessons.flatMap(escapedQuotesOnScreen)).toEqual([]);
  });
});
