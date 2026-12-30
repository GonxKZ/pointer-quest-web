#!/bin/bash
# The two tests, with src/App.tsx as it is, with the line and with the open branches merged
set -u
export GIT_AUTHOR_NAME=check GIT_AUTHOR_EMAIL=check@example.invalid GIT_COMMITTER_NAME=check GIT_COMMITTER_EMAIL=check@example.invalid
try() { # what, how many times
  npm run --silent build >build.log 2>&1 || { tail -30 build.log; echo "RESULT | $1 | the build fails"; return; }
  npx playwright test smoke -g 'the menu leaves a lesson|says that it is loading' --repeat-each="$2" --reporter=json >run.json 2>run.err
  WHAT="$1" node -e '
    const run = JSON.parse(fs.readFileSync("run.json", "utf8"));
    const seen = {};
    const walk = (suite) => {
      for (const spec of suite.specs ?? []) for (const test of spec.tests) for (const result of test.results) {
        const row = (seen[spec.title] ??= { passed: 0, failed: 0, times: [], error: "" });
        row[result.status === "passed" ? "passed" : "failed"] += 1;
        row.times.push((result.duration / 1000).toFixed(1));
        row.error ||= result.error?.message?.replace(/\u001b\[[0-9;]*m/g, "").split("\n").slice(0, 4).join(" ").slice(0, 260) ?? "";
      }
      (suite.suites ?? []).forEach(walk);
    };
    run.suites.forEach(walk);
    for (const [title, row] of Object.entries(seen))
      console.log(`RESULT | ${process.env.WHAT} | ${title} | ${row.passed} pass, ${row.failed} fail | ${row.times.join(" ")} s | ${row.error}`);'
}
git log --oneline -1
try 'without the line' 4
sed -i 's|<Router>|<Router useTransitions={false}>|' src/App.tsx
git diff --unified=0 src/App.tsx | tail -3
try 'with the line' 8
git commit --quiet --no-verify -am 'with the line'
for branch in fix/student-progress fix/readable-code-and-panels refactor/drop-offline-mode feat/lesson-catalog fix/shared-lesson-canvas test/compile-lesson-cpp; do
  git merge --quiet --no-edit "origin/$branch" || { echo "RESULT | conflict with $branch"; git diff --name-only --diff-filter=U; git merge --abort; }
done
git log --oneline -7
try 'with the line and the six open branches' 4
