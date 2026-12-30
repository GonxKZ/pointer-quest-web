// Writes src/mistakes.tsx, one mistake in each line, or says which of them the lint sees
const fs = require('node:fs');
const names = 'blur close closed event external focus frames history length location name open opener origin parent print screen scroll self status stop toolbar top'.split(' ');
const mistakes = [
  ['a text that is thrown', "export function thrown() { throw 'a text'; }"],
  ['a function made in a loop', 'export function loops() { const all: (() => number)[] = []; let i = 0; while (i < 3) { all.push(() => i); i += 1; } return all; }'],
  ['javascript: outside a link', "export const address = 'javascript:alert(1)';"],
  ['new Boolean(false)', 'export const wrapped = new Boolean(false);'],
  ['a comma instead of two statements', 'export function sequence(a: number[], b: number) { return a.sort(), b; }'],
  ['a new property in every array', "Object.defineProperty(Array.prototype, 'first', { value: 1 });"],
  ...names.map((name) => [`no variable: ${name}`, `export const g_${name} = () => ${name};`]),
  ['a comment that the page shows', 'export const Shown = () => <p>// shown</p>;'],
  ['target="_blank" without rel', 'export const Blank = () => <a href="https://example.org" target="_blank">out</a>;'],
  ['children with dangerouslySetInnerHTML', "export const Danger = () => <p dangerouslySetInnerHTML={{ __html: 'a' }}>b</p>;"],
];
if (process.argv[2] === 'write') fs.writeFileSync('src/mistakes.tsx', mistakes.map(([, code]) => code).join('\n') + '\n');
else {
  const [file] = JSON.parse(fs.readFileSync(0, 'utf8'));
  const seen = new Map();
  for (const { line, ruleId } of file.messages) seen.set(line, [...(seen.get(line) ?? []), ruleId]);
  const passes = mistakes.filter((_, i) => !seen.has(i + 1)).map(([what]) => what);
  console.log(`RESULT | mistakes | ${process.argv[3]} | sees ${mistakes.length - passes.length} of ${mistakes.length} | does not see: ${passes.join('; ') || 'none'}`);
}
