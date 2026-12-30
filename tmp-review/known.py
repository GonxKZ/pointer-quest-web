"""Make the browser test say which lines of e2e/known are the only one that covers some problem."""
from pathlib import Path

path = Path("e2e/lesson-scenes.spec.ts")
text = path.read_text(encoding="utf8")
old = "      expect.soft(problems.filter(({ selectors }) => !selectors.length)).toEqual([]);\n"
new = old + (
    "      for (const { rule, selectors } of problems)\n"
    "        if (selectors.length === 1) {\n"
    "          const from = own[rule]?.[selectors[0]] === undefined ? 'shared.json' : file;\n"
    "          process.stdout.write(`NEEDED ${from} | ${rule} | ${selectors[0]}\\n`);\n"
    "        }\n")
assert text.count(old) == 1
path.write_text(text.replace(old, new), encoding="utf8")
