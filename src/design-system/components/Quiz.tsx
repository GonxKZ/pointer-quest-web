/**
 * Pointer Quest Design System - Quiz Component
 *
 * The quiz of a lesson. It is graded once, with every question answered. From then on the answers
 * are locked, each one has its explanation and the page has the score, through useLessonResult.
 */

import React, { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import styled, { css } from 'styled-components';
import { useApp } from '../../context/AppContext';
import { useLessonResult } from '../../context/LessonResultContext';
import { theme as tokens } from '../theme';
import { accentOf, colorsOf } from './DataDisplay';

export interface QuizQuestion {
  id: string;
  prompt: ReactNode;
  options: ReactNode[];
  /** Place of the right option. The first one is 0. */
  answer: number;
  explanation: ReactNode;
}

export interface QuizProps {
  /** It is stored with the score, so it has to be different in each lesson. */
  id: string;
  questions: QuizQuestion[];
}

const texts = {
  en: {
    quiz: 'Quiz',
    grade: 'Check the answers',
    missing: (numbers: string) => `Answer every question first. Missing: ${numbers}.`,
    score: (score: number) => `${score} out of 100`,
    summary: (right: number, total: number) =>
      `${right} of ${total} right. Below, the explanation of each one.`,
    right: 'Right.',
    wrong: 'Wrong.',
    rightAnswer: 'right answer',
    yourAnswer: 'your answer',
  },
  es: {
    quiz: 'Cuestionario',
    grade: 'Corregir',
    missing: (numbers: string) => `Contesta antes todas las preguntas. Faltan: ${numbers}.`,
    score: (score: number) => `${score} sobre 100`,
    summary: (right: number, total: number) =>
      `${right} de ${total} bien. Debajo, la explicación de cada una.`,
    right: 'Bien.',
    wrong: 'Mal.',
    rightAnswer: 'respuesta correcta',
    yourAnswer: 'tu respuesta',
  },
};

/** With its own background, because the lessons keep a dark one behind also in the light theme. */
const Form = styled.form`
  padding: ${tokens.spacing[4]};
  border: 1px solid ${(props) => colorsOf(props).border.primary};
  border-radius: ${tokens.borderRadius.lg};
  background: ${(props) => colorsOf(props).background.surface};
  color: ${(props) => colorsOf(props).text.primary};
  line-height: ${tokens.typography.lineHeight.normal};
  text-align: left;
`;

const Score = styled.p`
  font-size: ${tokens.typography.fontSize['2xl']};
  font-weight: ${tokens.typography.fontWeight.bold};
`;

const Summary = styled.p`
  margin-bottom: ${tokens.spacing[4]};
`;

const Question = styled.fieldset`
  min-width: 0;
  padding-bottom: ${tokens.spacing[4]};
  border: 0;

  &:not(:first-child) {
    padding-top: ${tokens.spacing[4]};
    border-top: 1px solid ${(props) => colorsOf(props).border.primary};
  }

  /* Without this the browser writes it over the line above */
  legend {
    float: left;
    width: 100%;
    margin-bottom: ${tokens.spacing[2]};
    font-weight: ${tokens.typography.fontWeight.semibold};
  }

  legend + * {
    clear: both;
  }
`;

const focusRing = css`
  &&:focus-visible {
    outline: 3px solid ${(props) => colorsOf(props).border.focus};
    outline-offset: 2px;
    box-shadow: none;
  }
`;

const Option = styled.label<{ $mark?: 'success' | 'error'; $locked: boolean }>`
  display: flex;
  align-items: center;
  gap: ${tokens.spacing[3]};
  min-height: 44px;
  padding: ${tokens.spacing[2]} ${tokens.spacing[3]};
  border-left: 4px solid ${(props) => (props.$mark ? accentOf(props, props.$mark) : 'transparent')};

  ${({ $locked }) =>
    !$locked &&
    css`
      cursor: pointer;

      &:hover {
        background: ${(props) => colorsOf(props).background.hover};
      }
    `}
`;

/** The label is the target to press, so the button itself does not need the minimum size of the others. */
const Radio = styled.input`
  flex: none;
  width: 1.25rem;
  min-width: 0;
  height: 1.25rem;
  min-height: 0;
  margin: 0;
  accent-color: ${(props) => colorsOf(props).border.focus};

  ${focusRing}
`;

const Explanation = styled.p`
  margin: ${tokens.spacing[3]} 0 0;
`;

const Missing = styled.p`
  margin-bottom: ${tokens.spacing[3]};
`;

const GradeButton = styled.button`
  min-height: 44px;
  padding: ${tokens.spacing[2]} ${tokens.spacing[6]};
  border: 2px solid ${(props) => colorsOf(props).border.focus};
  border-radius: ${tokens.borderRadius.base};
  background: transparent;
  color: ${(props) => colorsOf(props).text.primary};
  font: inherit;
  font-weight: ${tokens.typography.fontWeight.semibold};
  cursor: pointer;

  &:hover {
    background: ${(props) => colorsOf(props).background.hover};
  }

  ${focusRing}
`;

function QuizForm({ id, questions }: QuizProps) {
  const text = texts[useApp().state.language];
  const { report } = useLessonResult();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [tried, setTried] = useState(false);
  const [graded, setGraded] = useState(false);
  const firstOptions = useRef<Record<string, HTMLInputElement | null>>({});
  const scoreLine = useRef<HTMLParagraphElement>(null);

  // The explanations come after the score, so whoever reads with the keyboard goes on from there
  useEffect(() => {
    if (graded) scoreLine.current?.focus();
  }, [graded]);

  if (questions.length === 0) return null;

  const missing = questions.filter((question) => answers[question.id] === undefined);
  const isRight = (question: QuizQuestion) => answers[question.id] === question.answer;
  const right = questions.filter(isRight).length;
  const score = Math.round((right / questions.length) * 100);

  const grade = (event: FormEvent) => {
    event.preventDefault();
    if (graded) return;
    if (missing.length > 0) {
      setTried(true);
      firstOptions.current[missing[0].id]?.focus();
      return;
    }
    setGraded(true);
    report({
      source: id,
      score,
      exercises: questions.map((question) => ({
        exerciseId: question.id,
        completed: isRight(question),
        score: isRight(question) ? 100 : 0,
      })),
    });
  };

  return (
    <Form aria-label={text.quiz} noValidate onSubmit={grade}>
      {graded && (
        <>
          <Score ref={scoreLine} tabIndex={-1}>
            {text.score(score)}
          </Score>
          <Summary>{text.summary(right, questions.length)}</Summary>
        </>
      )}
      {questions.map((question, index) => (
        <Question key={question.id} disabled={graded}>
          <legend>
            {index + 1}. {question.prompt}
          </legend>
          {question.options.map((option, place) => {
            const isAnswer = graded && place === question.answer;
            const isMistake = graded && place === answers[question.id] && !isAnswer;
            return (
              <Option
                key={place}
                $mark={isAnswer ? 'success' : isMistake ? 'error' : undefined}
                $locked={graded}
              >
                <Radio
                  ref={(radio: HTMLInputElement | null) => {
                    if (place === 0) firstOptions.current[question.id] = radio;
                  }}
                  type="radio"
                  name={`${id}-${question.id}`}
                  required
                  checked={answers[question.id] === place}
                  onChange={() => setAnswers((previous) => ({ ...previous, [question.id]: place }))}
                />
                <span>
                  {option}
                  {isAnswer && ` (${text.rightAnswer})`}
                  {isMistake && ` (${text.yourAnswer})`}
                </span>
              </Option>
            );
          })}
          {graded && (
            <Explanation>
              <strong>{isRight(question) ? text.right : text.wrong}</strong> {question.explanation}
            </Explanation>
          )}
        </Question>
      ))}
      {!graded && (
        <>
          <Missing role="status">
            {tried &&
              missing.length > 0 &&
              text.missing(missing.map((question) => questions.indexOf(question) + 1).join(', '))}
          </Missing>
          <GradeButton type="submit">{text.grade}</GradeButton>
        </>
      )}
    </Form>
  );
}

/** With another id it is another quiz, and nothing is left of the answers to the one before. */
export const Quiz: React.FC<QuizProps> = (props) => <QuizForm key={props.id} {...props} />;
