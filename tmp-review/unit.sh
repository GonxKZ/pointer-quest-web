#!/usr/bin/env bash
# Breaks what the unit tests should see.
set -uo pipefail
try() {
  if git diff --quiet -- src; then echo "UNIT $1: the change did nothing"; return; fi
  npx react-scripts test --watchAll=false src/components/scene src/__tests__ >out.txt 2>&1
  echo "UNIT $1: exit $? $(grep -E '^Tests:' out.txt)"
  grep -E '●.*›|^\s+● ' out.txt | sort -u | head -5
  git checkout -q -- src
}
sed -i -E 's/drawable\((file\.filename|sourceValue|_arg)\)/\1/' src/lessons/Lesson13_*.tsx src/lessons/Lesson28_*.tsx src/lessons/Lesson31_*.tsx
git diff --stat -- src
try 'typed texts without drawable'
sed -i 's/<LessonStyles className="lesson-container">/<div className="lesson-container">/; s#</LessonStyles>#</div>#' src/lessons/Lesson100_*.tsx
try 'lesson 100 without LessonStyles'
sed -i 's/^  \.tool-category,$//' src/components/scene/LessonStyles.ts
try 'a class name without a rule'
sed -i 's/✓ Empty Base/✅ Empty Base/' src/lessons/Lesson13_*.tsx
try 'an emoji in a 3D text'
