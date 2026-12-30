import type { ReactNode } from 'react';
import { renderHook } from '@testing-library/react';
import { LessonResultContext, useLessonResult, type LessonResult } from '../LessonResultContext';

const result: LessonResult = {
  source: 'swap',
  score: 50,
  exercises: [
    { exerciseId: 'copies', completed: true, score: 100 },
    { exerciseId: 'moves', completed: false, score: 0 },
  ],
};

describe('useLessonResult', () => {
  it('gives the result to the page around the lesson', () => {
    const received: LessonResult[] = [];
    const page = { report: (reported: LessonResult) => received.push(reported) };
    const { result: hook } = renderHook(useLessonResult, {
      wrapper: ({ children }: { children: ReactNode }) => (
        <LessonResultContext.Provider value={page}>{children}</LessonResultContext.Provider>
      ),
    });
    hook.current.report(result);
    expect(received).toEqual([result]);
  });

  it('can be used without a page around', () => {
    const { result: hook } = renderHook(useLessonResult);
    expect(hook.current.report(result)).toBeUndefined();
  });
});
