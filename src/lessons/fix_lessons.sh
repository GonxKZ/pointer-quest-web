#!/bin/bash

# Array of lesson files and their lesson numbers
declare -A lessons=(
  ["Lesson66_TypePunning.tsx"]="66"
  ["Lesson67_MemoryAliasing.tsx"]="67" 
  ["Lesson68_ObjectLifetime.tsx"]="68"
  ["Lesson69_LowLevelMemory.tsx"]="69"
  ["Lesson70_AdvancedMemoryPatterns.tsx"]="70"
  ["Lesson71_WeakPtr.tsx"]="71"
  ["Lesson72_StringView.tsx"]="72"
  ["Lesson75_CustomDeleters.tsx"]="75"
  ["Lesson76_ResourceGuards.tsx"]="76"
  ["Lesson77_StringOptimization.tsx"]="77"
  ["Lesson78_MemoryArenas.tsx"]="78"
  ["Lesson79_MemoryTracking.tsx"]="79"
)

# Loop through each lesson file
for file in "${!lessons[@]}"; do
  lesson_num="${lessons[$file]}"
  
  if [ -f "$file" ]; then
    echo "Checking $file (lesson $lesson_num)..."
    
    # Check if file already has lessonNumber
    if grep -q "lessonNumber=" "$file"; then
      echo "  Already has lessonNumber prop"
    else
      echo "  Missing lessonNumber prop - need to fix manually"
    fi
  else
    echo "File $file not found"
  fi
done
