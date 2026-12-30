// Every text of the lessons (strings, templates and JSX) that one commit has and the other does not.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import ts from 'typescript';

const [before, after] = process.argv.slice(2);
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 1 << 28 });
const files = git('ls-tree', '-r', '--name-only', after, 'src/lessons').trim().split('\n').filter((f) => /Lesson\d+_.*\.tsx$/.test(f));
let fragments = 0;
const read = (commit, file) => {
  const source = ts.createSourceFile(file, git('show', `${commit}:${file}`), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const texts = [];
  let code = '';
  (function walk(node, inText) {
    const text3D = inText || (ts.isJsxElement(node) && node.openingElement.tagName.getText() === 'Text');
    if (ts.isStringLiteralLike(node) || ts.isJsxText(node) || ts.isTemplateLiteralToken(node)) {
      if (node.text.trim()) texts.push(`${text3D ? '3D ' : ''}${node.text}`);
      // A 3D text can name std:: too, and those do change
      if (!ts.isJsxText(node) && !text3D && node.text.includes('\n') && /[;{}]/.test(node.text)) {
        code += `${node.text}\0`;
        fragments++;
      }
    }
    ts.forEachChild(node, (child) => walk(child, text3D));
  })(source, false);
  return { texts, code };
};
const count = (list) => list.reduce((map, x) => map.set(x, (map.get(x) ?? 0) + 1), new Map());
let changed = 0;
const hashes = [createHash('sha256'), createHash('sha256')];
for (const file of files) {
  const [old, now] = [read(before, file), read(after, file)];
  hashes[0].update(old.code);
  hashes[1].update(now.code);
  const [a, b] = [count(old.texts), count(now.texts)];
  const gone = [...a].filter(([text, n]) => n > (b.get(text) ?? 0)).map(([text]) => text);
  const come = [...b].filter(([text, n]) => n > (a.get(text) ?? 0)).map(([text]) => text);
  if (gone.length + come.length) changed++;
  for (const text of gone) process.stdout.write(`- ${file.slice(12, 21)} ${JSON.stringify(text.slice(0, 160))}\n`);
  for (const text of come) process.stdout.write(`+ ${file.slice(12, 21)} ${JSON.stringify(text.slice(0, 160))}\n`);
}
process.stdout.write(`${files.length} lessons, ${changed} with some other text\n`);
process.stdout.write(`${fragments / 2} fragments of code in each\n`);
process.stdout.write(`C++ before ${hashes[0].digest('hex')}\nC++ after  ${hashes[1].digest('hex')}\n`);
