/**
 * How a lesson tells the result of its quiz to the page that shows it
 *
 * A lesson does not know where the progress is kept, nor how long it has been open. The page does,
 * and provides the function that receives the result. Without a page around, nobody receives it.
 */

import { createContext, useContext } from 'react';

/** With the names of ExerciseProgress, which is how it is stored. */
export interface ExerciseResult {
  exerciseId: string;
  /** Whether it was solved well. */
  completed: boolean;
  /** From 0 to 100. */
  score: number;
}

export interface LessonResult {
  /** The id of the quiz. */
  source: string;
  /** From 0 to 100. */
  score: number;
  exercises: ExerciseResult[];
}

export interface LessonResultReceiver {
  report: (result: LessonResult) => void;
}

export const LessonResultContext = createContext<LessonResultReceiver>({
  report: () => undefined,
});

export const useLessonResult = (): LessonResultReceiver => useContext(LessonResultContext);
