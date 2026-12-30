#!/usr/bin/env bash
# Leaves out one protection at a time and says which browser tests of the branch notice it.
set -uo pipefail
tests='lesson (1|2|3|14|28|38|52|75|98|100|110|113|117) shows|/3d|finger|WebGL|ten lessons'
for mutant in $MUTANTS; do
  rm -rf build
  cp -r build-mutable build
  sed -i "s#<head>#<head><script>window.mutant='$mutant'</script>#" build/index.html
  test "$(grep -c "window.mutant='$mutant'" build/index.html)" = 1 || exit 1
  npx playwright test lesson-scenes --reporter=list --workers=3 --grep "$tests" >"out-$mutant.txt" 2>&1
  echo "MUTANT $mutant: exit $?"
  grep -E '^ +[0-9]+ (passed|failed|flaky|did not run)' "out-$mutant.txt"
  grep -E '^ +✘' "out-$mutant.txt" | sed 's/^/    /'
  grep -E 'Error:' "out-$mutant.txt" | sort | uniq -c | head -8
done
