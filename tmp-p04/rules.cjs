// Which rules of master are no longer active: rules.cjs <master> <another folder> <file>...
const { execFileSync } = require('node:child_process');
const [, , master, other, ...files] = process.argv;
const plain = (name) => name.replace(/^jest\//, 'vitest/').replace(/^@typescript-eslint\//, '').replace(/^testing-library\/(await-async|no-await-sync)-query$/, 'testing-library/$1-queries');
const active = (folder, file) => {
  const text = execFileSync('npx', ['eslint', '--print-config', file], { cwd: folder, encoding: 'utf8', maxBuffer: 1e8 });
  const on = ([, value]) => !['off', 0].includes(Array.isArray(value) ? value[0] : value);
  return Object.entries(JSON.parse(text).rules).filter(on).map(([name]) => name);
};
for (const file of files) {
  const before = active(master, file);
  const now = new Set(active(other, file).map(plain));
  const gone = before.filter((name) => !now.has(plain(name)));
  console.log(`RESULT | rules | ${file} | ${before.length} active in master, ${gone.length} of them not here: ${gone.join(' ')}`);
}
