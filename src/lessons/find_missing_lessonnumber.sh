#\!/bin/bash

# Find all lesson files that use LessonLayout but dont have lessonNumber
echo "Finding lesson files that need lessonNumber prop..."

for file in Lesson*.tsx; do
  if [ -f "$file" ]; then
    # Extract lesson number from filename
    lesson_num=$(echo "$file" | sed "s/Lesson\([0-9][0-9]*\)_.*/\1/" | sed "s/^0*//")
    
    # Check if file contains LessonLayout but not lessonNumber
    if grep -q "LessonLayout" "$file" && \! grep -q "lessonNumber=" "$file"; then
      echo "$file needs lessonNumber={$lesson_num}"
    fi
  fi
done
