import { useState, type ReactNode } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { AppProvider, useApp } from '../../../context/AppContext';
import { LessonResultContext, type LessonResult } from '../../../context/LessonResultContext';
import { Quiz, type QuizQuestion } from '../Quiz';

// In each question the right option is another one: first, second, third, first and second
const questions: QuizQuestion[] = [0, 1, 2, 0, 1].map((answer, index) => ({
  id: `q${index + 1}`,
  prompt: `Prompt ${index + 1}`,
  options: ['Copies', 'Moves', 'Leaks'],
  answer,
  explanation: `Because ${index + 1}`,
}));

function SpanishButton() {
  const { dispatch } = useApp();
  return (
    <button onClick={() => dispatch({ type: 'CHANGE_LANGUAGE', payload: 'es' })}>Español</button>
  );
}

/** Shows the quiz and returns what it reports. */
function show(quiz: ReactNode = <Quiz id="moves" questions={questions} />) {
  const reported: LessonResult[] = [];
  render(
    <AppProvider>
      <LessonResultContext.Provider value={{ report: (result) => reported.push(result) }}>
        {quiz}
        <SpanishButton />
      </LessonResultContext.Provider>
    </AppProvider>,
  );
  return reported;
}

const question = (number: number) =>
  within(screen.getByRole('group', { name: new RegExp(`Prompt ${number}$`) }));
const option = (number: number, index: number) => question(number).getAllByRole('radio')[index];
const answer = async (user: UserEvent, choices: number[]) => {
  for (const [index, choice] of choices.entries()) await user.click(option(index + 1, choice));
};
const grade = (user: UserEvent) =>
  user.click(screen.getByRole('button', { name: 'Check the answers' }));

describe('Quiz', () => {
  it('is not graded until every question has an answer, and says which ones are left', async () => {
    const user = userEvent.setup();
    const reported = show();
    await user.click(option(2, 1));
    await grade(user);
    expect(screen.getByRole('status')).toHaveTextContent(
      'Answer every question first. Missing: 1, 3, 4, 5.',
    );
    expect(option(1, 0)).toHaveFocus();
    expect(screen.queryByText('Because 2')).not.toBeInTheDocument();
    expect(reported).toEqual([]);

    await user.click(option(1, 0));
    expect(screen.getByRole('status')).toHaveTextContent('Missing: 3, 4, 5.');
  });

  it.each([
    { choices: [0, 1, 2, 0, 1], score: 100, right: 5 },
    { choices: [0, 0, 0, 1, 0], score: 20, right: 1 },
    { choices: [1, 0, 0, 1, 0], score: 0, right: 0 },
  ])('$right right out of 5 is a score of $score', async ({ choices, score, right }) => {
    const user = userEvent.setup();
    const reported = show();
    await answer(user, choices);
    await grade(user);
    expect(screen.getByText(`${score} out of 100`)).toBeInTheDocument();
    expect(screen.getByText(new RegExp(`^${right} of 5 right`))).toBeInTheDocument();
    expect(reported).toEqual([
      {
        source: 'moves',
        score,
        exercises: questions.map(({ id, answer: rightChoice }, index) => ({
          exerciseId: id,
          completed: choices[index] === rightChoice,
          score: choices[index] === rightChoice ? 100 : 0,
        })),
      },
    ]);
  });

  it('explains each answer once graded, and then nothing can change', async () => {
    const user = userEvent.setup();
    const reported = show();
    await answer(user, [0, 2, 2, 0, 1]);
    // Twice in a row, and it counts once
    await user.dblClick(screen.getByRole('button', { name: 'Check the answers' }));

    expect(question(1).getByText('Right.')).toBeInTheDocument();
    expect(question(2).getByText('Wrong.')).toBeInTheDocument();
    expect(question(2).getByRole('radio', { name: 'Moves (right answer)' })).not.toBeChecked();
    expect(question(2).getByRole('radio', { name: 'Leaks (your answer)' })).toBeChecked();
    for (const { explanation } of questions) {
      expect(screen.getByText(explanation as string)).toBeInTheDocument();
    }

    await user.click(option(2, 1));
    expect(option(2, 1)).not.toBeChecked();
    for (const radio of screen.getAllByRole('radio')) expect(radio).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Check the answers' })).not.toBeInTheDocument();
    expect(screen.getByText('80 out of 100')).toBeInTheDocument();
    expect(reported).toHaveLength(1);
  });

  it('can be answered and graded with the keyboard alone', async () => {
    const user = userEvent.setup();
    const reported = show();
    await user.tab();
    expect(option(1, 0)).toHaveFocus();
    // Enter in the middle does not grade either
    await user.keyboard(' {Enter}');
    expect(reported).toEqual([]);
    expect(option(2, 0)).toHaveFocus();
    for (const { answer: rightChoice } of questions.slice(1)) {
      await user.keyboard(` ${'{ArrowDown}'.repeat(rightChoice)}`);
      await user.tab();
    }
    await user.keyboard('{Enter}');
    expect(screen.getByText('100 out of 100')).toHaveFocus();
    expect(reported.map(({ score }) => score)).toEqual([100]);
    await user.keyboard('{Enter} ');
    expect(reported).toHaveLength(1);
  });

  it('keeps the answers when the lesson changes its language', async () => {
    const spanish = questions.map((item, index) => ({ ...item, prompt: `Enunciado ${index + 1}` }));
    function BilingualQuiz() {
      const { language } = useApp().state;
      return <Quiz id="moves" questions={language === 'en' ? questions : spanish} />;
    }
    const user = userEvent.setup();
    show(<BilingualQuiz />);
    await answer(user, [0, 1, 2, 0, 0]);
    await user.click(screen.getByRole('button', { name: 'Español' }));
    await user.click(screen.getByRole('button', { name: 'Corregir' }));
    expect(screen.getByRole('form', { name: 'Cuestionario' })).toBeInTheDocument();
    expect(screen.getByText('80 sobre 100')).toBeInTheDocument();
    const last = within(screen.getByRole('group', { name: /Enunciado 5$/ }));
    expect(last.getByRole('radio', { name: 'Copies (tu respuesta)' })).toBeChecked();
    expect(last.getByRole('radio', { name: 'Moves (respuesta correcta)' })).not.toBeChecked();
  });

  it('starts again when it becomes another quiz', async () => {
    function TwoQuizzes() {
      const [id, setId] = useState('first');
      return (
        <>
          <Quiz id={id} questions={questions} />
          <button onClick={() => setId('second')}>Next</button>
        </>
      );
    }
    const user = userEvent.setup();
    const reported = show(<TwoQuizzes />);
    await answer(user, [0, 1, 2, 0, 1]);
    await grade(user);
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await grade(user);
    expect(screen.getByRole('status')).toHaveTextContent('Missing: 1, 2, 3, 4, 5.');
    expect(reported.map(({ source }) => source)).toEqual(['first']);
  });

  it('paints nothing without questions', () => {
    show(<Quiz id="empty" questions={[]} />);
    expect(screen.queryByRole('form')).not.toBeInTheDocument();
  });
});
