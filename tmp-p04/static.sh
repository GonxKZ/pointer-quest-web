#!/bin/bash
# What the lint and knip see before and after the changes, and with the open branches
set -u
export GIT_AUTHOR_NAME=check GIT_AUTHOR_EMAIL=check@example.invalid GIT_COMMITTER_NAME=check GIT_COMMITTER_EMAIL=check@example.invalid
tools=$(mktemp -d); cp tmp-p04/* "$tools"
git rm -rq tmp-p04 .github/workflows/tmp-p04.yml && git commit --quiet --no-verify -m 'without the scripts'
root=$PWD
say() { echo "RESULT | $*"; }
copy() { git worktree add --quiet --detach "$1" "$2" && [ "$2" = origin/master ] || ln -s "$root/node_modules" "$1/node_modules"; }

copy ../before 4ff2ef85ddd9acd88549563aaeaf3b4ba58f5474
copy ../master origin/master
(cd ../master && npm ci --no-audit --no-fund >"$tools/ci.log" 2>&1) || tail "$tools/ci.log"

echo '--- The rules'
for folder in ../before "$root"; do
  echo "in $folder"
  node "$tools/rules.cjs" ../master "$folder" src/App.tsx src/App.test.tsx e2e/smoke.spec.ts e2e/support/serve.mjs
done

echo '--- The mistakes'
for folder in ../master ../before "$root"; do
  (cd "$folder" && node "$tools/mistakes.cjs" write && npx eslint --format json src/mistakes.tsx 2>"$tools/err" | node "$tools/mistakes.cjs" read "$folder")
done
npx tsc --noEmit | tee "$tools/tsc.txt"; say "TypeScript finds $(grep -c 'src/mistakes' "$tools/tsc.txt") problems in the file of the mistakes"
rm src/mistakes.tsx ../before/src/mistakes.tsx ../master/src/mistakes.tsx

echo '--- The branch'
for command in type-check lint unused format:check; do
  npm run --silent "$command" >"$tools/out" 2>&1; say "this branch | $command | $?"; tail -5 "$tools/out"
done
npx eslint . --prune-suppressions >"$tools/out" 2>&1; say "prune | $? | $(git status --porcelain | wc -l) files change"
say "hints of knip before: $(cd ../before && npx knip --production --files 2>&1 | grep -c 'src/catalog')"
say "hints of knip now: $(npx knip --production --files 2>&1 | grep -c 'src/catalog')"

echo '--- The catalog of #15'
copy ../catalog HEAD
cd ../catalog && git merge --quiet --no-edit origin/feat/lesson-catalog
unused() { npm run --silent unused >"$tools/out" 2>&1; say "catalog | $1 | $? | $(grep -E '^src/|entries|content/' "$tools/out" | tr -s ' ' | tr '\n' ' ')"; }
unused 'as it is'
cp src/catalog/entries/007.ts src/catalog/entries/121.ts; unused 'with a lesson that the index does not name'
git show 4ff2ef85ddd9acd88549563aaeaf3b4ba58f5474:knip.json >knip.json; unused 'the same with the patterns of before'
git checkout --quiet knip.json; rm src/catalog/entries/121.ts
cp src/catalog/content/007.ts src/catalog/content/121.ts; unused 'with a theory that the index does not name'
cd "$root"

echo '--- The open branches'
branches='fix/student-progress fix/readable-code-and-panels refactor/drop-offline-mode feat/lesson-catalog fix/shared-lesson-canvas test/compile-lesson-cpp'
for one in $branches all; do
  copy ../merged HEAD
  cd ../merged
  for branch in $([ "$one" = all ] && echo "$branches" || echo "$one"); do
    git merge --quiet --no-edit "origin/$branch" || { say "conflict with $branch: $(git diff --name-only --diff-filter=U | tr '\n' ' ')"; git merge --abort; }
  done
  for command in type-check lint unused format:check; do
    npm run --silent "$command" >"$tools/out" 2>&1; code=$?; say "$one | $command | $code"; [ $code = 0 ] || tail -40 "$tools/out"
  done
  [ "$one" != all ] || { npm test >"$tools/out" 2>&1; say "$one | npm test | $?"; tail -12 "$tools/out"; }
  cd "$root"; git worktree remove --force ../merged
done

echo '--- The step of CodeQL, with the jq of this machine'
jq --version
python3 -c 'import yaml' 2>/dev/null || pip install --quiet pyyaml
python3 "$tools/cases.py" ../before/.github/workflows/security.yml .github/workflows/security.yml
python3 "$tools/weight.py" .github/workflows/ci.yml
