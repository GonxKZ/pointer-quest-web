import { useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import styled from 'styled-components';
import { difficulties, getContentLoader, introduction, lessons, topics } from '../catalog';
import type { Language, LessonEntry, Localized } from '../catalog';
import { searchLessons } from '../catalog/search';
import Theory from '../catalog/Theory';
import { useApp } from '../context/AppContext';
import { useStudentProgress } from '../context/StudentProgressContext';

const total = lessons.length;
const underReviewCount = lessons.filter((lesson) => lesson.underReview).length;

const texts = {
  es: {
    title: 'Lecciones',
    lead: `${total} lecciones de C++, desde qué es un puntero hasta las estructuras que varios hilos usan sin candados.`,
    completedCount: (count: number) =>
      count === 0 ? 'Todavía no has completado ninguna.' : `Has completado ${count} de ${total}.`,
    readIntroduction: 'Leer la introducción',
    find: 'Busca una lección',
    search: 'Buscar por número o por palabras',
    topic: 'Tema',
    anyTopic: 'Todos',
    difficulty: 'Dificultad',
    anyDifficulty: 'Todas',
    state: 'Estado',
    anyState: 'Todas',
    completed: 'Completadas',
    pending: 'Por completar',
    clear: 'Quitar los filtros',
    results: (count: number) => {
      if (count === 0) {
        return 'Ninguna lección coincide con lo que buscas. Prueba con otra palabra o quita los filtros.';
      }
      if (count === total) return `Se ven las ${total} lecciones.`;
      return `Se ${count === 1 ? 've' : 'ven'} ${count} de ${total} lecciones.`;
    },
    aboutReview: `Lecciones en revisión: ${underReviewCount}. Tienen errores conocidos en su código, en sus cifras o en sus preguntas, y se están corrigiendo. Mientras tanto, contrasta lo que leas en ellas.`,
    level: (difficulty: string) => `nivel ${difficulty.toLowerCase()}`,
    length: (minutes: number) => `Unos ${minutes} minutos`,
    languages: { es: 'en español', en: 'en inglés', both: 'en español y en inglés' },
    done: 'Completada',
    underReview: 'En revisión',
    theory: 'Teoría y ejercicios',
  },
  en: {
    title: 'Lessons',
    lead: `${total} C++ lessons, from what a pointer is to the structures that several threads use without locks.`,
    completedCount: (count: number) =>
      count === 0 ? 'You have not completed any yet.' : `You have completed ${count} of ${total}.`,
    readIntroduction: 'Read the introduction',
    find: 'Find a lesson',
    search: 'Search by number or by words',
    topic: 'Topic',
    anyTopic: 'All',
    difficulty: 'Difficulty',
    anyDifficulty: 'All',
    state: 'State',
    anyState: 'All',
    completed: 'Completed',
    pending: 'Not completed',
    clear: 'Clear the filters',
    results: (count: number) => {
      if (count === 0) {
        return 'No lesson matches what you are looking for. Try another word or clear the filters.';
      }
      return count === total
        ? `Showing all ${total} lessons.`
        : `Showing ${count} of ${total} lessons.`;
    },
    aboutReview: `Lessons under review: ${underReviewCount}. They have known mistakes in their code, their figures or their questions, and they are being fixed. Until then, check what you read in them against another source.`,
    level: (difficulty: string) => `${difficulty.toLowerCase()} level`,
    length: (minutes: number) => `About ${minutes} minutes`,
    languages: { es: 'in Spanish', en: 'in English', both: 'in Spanish and English' },
    done: 'Completed',
    underReview: 'Under review',
    theory: 'Theory and exercises',
  },
};

const Page = styled.div`
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem clamp(1rem, 4vw, 2rem);
  color: ${({ theme }) => theme.colors.text.primary};

  h1 {
    font-size: 2.25rem;
    line-height: 1.2;
  }

  h2 {
    font-size: 1.5rem;
    line-height: 1.3;
  }

  h1 + p {
    margin-top: 0.5rem;
  }

  p {
    max-width: 42rem;
  }
`;

const Section = styled.section`
  margin-top: 2.5rem;

  > p {
    margin-top: 0.5rem;
  }
`;

const Button = styled.button`
  min-height: 44px;
  margin: 0.75rem 0;
  padding: 0.5rem 1rem;
  border: 1px solid ${({ theme }) => theme.colors.text.secondary};
  border-radius: 4px;
  background: transparent;
  color: ${({ theme }) => theme.colors.text.primary};
  font: inherit;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }

  /* An arrow for the ones that open a text: to the right if it is closed, down if it is open */
  &[aria-expanded]::before {
    content: '';
    display: inline-block;
    margin-right: 0.25rem;
    border: 0.3em solid transparent;
    border-left-color: currentColor;
  }

  &[aria-expanded='true']::before {
    transform: translate(-0.15em, 0.15em) rotate(90deg);
  }
`;

const Filters = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
  gap: 1rem;
  align-items: end;
  margin: 1rem 0;
`;

const Field = styled.label`
  input,
  select {
    display: block;
    width: 100%;
    margin: 0.25rem 0 0;
    padding: 0.5rem 0.75rem;
    border: 1px solid ${({ theme }) => theme.colors.text.secondary};
    border-radius: 4px;
    background: ${({ theme }) => theme.colors.background.input};
    color: ${({ theme }) => theme.colors.text.primary};
    font: inherit;
  }

  /* The list that opens is outside the page and does not see its background */
  option {
    background: ${({ theme }) => theme.colors.text.inverse};
  }
`;

const Lessons = styled.ol`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 20rem), 1fr));
  column-gap: 2.5rem;
  margin-top: 1.5rem;
  list-style: none;
`;

const Card = styled.li<{ $wide: boolean }>`
  /* The theory takes the whole width, or its code would not fit in one column */
  grid-column: ${({ $wide }) => ($wide ? '1 / -1' : 'auto')};
  min-width: 0;
  padding: 1rem 0 1.5rem;
  border-top: 1px solid ${({ theme }) => theme.colors.border.primary};

  h3 {
    font-size: 1.125rem;
    line-height: 1.4;
  }

  h3 a {
    display: flex;
    gap: 0.75rem;
    align-items: baseline;
    min-height: 44px;
    margin: 0;
    padding: 0.5rem 0;
    color: ${({ theme }) => theme.colors.text.primary};
    text-decoration-thickness: 1px;
    text-underline-offset: 0.2em;
    overflow-wrap: anywhere;
  }

  /* A long title would leave the number the width of one digit, and 59 would take two lines */
  h3 a > span:first-child {
    flex: none;
  }

  h3 a:hover {
    text-decoration-thickness: 2px;
  }

  > p {
    margin-bottom: 0.5rem;
    color: ${({ theme }) => theme.colors.text.secondary};
  }
`;

const Marks = styled.p`
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1rem;
  font-weight: 600;
`;

type Option = { id: string; name: Localized };

interface ChoiceProps {
  label: string;
  /** What the option that filters nothing says */
  any: string;
  value: string;
  options: readonly Option[];
  language: Language;
  onChange: (value: string) => void;
}

function Choice({ label, any, value, options, language, onChange }: ChoiceProps) {
  return (
    <Field>
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">{any}</option>
        {options.map(({ id, name }) => (
          <option key={id} value={id}>
            {name[language]}
          </option>
        ))}
      </select>
    </Field>
  );
}

const states: Option[] = [
  { id: 'completed', name: { es: texts.es.completed, en: texts.en.completed } },
  { id: 'pending', name: { es: texts.es.pending, en: texts.en.pending } },
];

const nameOf = (options: readonly Option[], id: string, language: Language) =>
  options.find((option) => option.id === id)?.name[language] ?? id;

function Introduction({ language }: { language: Language }) {
  const [open, setOpen] = useState(false);
  const load = getContentLoader(0);
  return (
    <Section aria-labelledby="introduction-title">
      <h2 id="introduction-title">{introduction.title[language]}</h2>
      <p>{introduction.description[language]}</p>
      <Button aria-expanded={open} onClick={() => setOpen(!open)}>
        {texts[language].readIntroduction}
      </Button>
      {open && load && <Theory load={load} headingLevel={3} />}
    </Section>
  );
}

interface LessonCardProps {
  lesson: LessonEntry;
  language: Language;
  completed: boolean;
}

function LessonCard({ lesson, language, completed }: LessonCardProps) {
  const { id, title, description, topic, difficulty, minutes, languages, underReview } = lesson;
  const [open, setOpen] = useState(false);
  const text = texts[language];
  const about = `${nameOf(topics, topic, language)}, ${text.level(nameOf(difficulties, difficulty, language))}.`;
  const reading = `${text.length(minutes)}, ${text.languages[languages.length > 1 ? 'both' : languages[0]]}.`;
  const load = getContentLoader(id);

  return (
    <Card $wide={open}>
      <h3 id={`lesson-${id}`}>
        <Link to={`/lessons/${id}`}>
          <span>{id}</span> <span>{title[language]}</span>
        </Link>
      </h3>
      <p>{description[language]}</p>
      <p>
        {about} {reading}
      </p>
      {(completed || underReview) && (
        <Marks>
          {completed && <span>{text.done}</span>}
          {underReview && <span>{text.underReview}</span>}
        </Marks>
      )}
      {load && (
        <Button
          id={`theory-${id}`}
          aria-labelledby={`theory-${id} lesson-${id}`}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {text.theory}
        </Button>
      )}
      {open && load && <Theory load={load} headingLevel={4} />}
    </Card>
  );
}

/**
 * The filters and the function that replaces them. The address keeps them, so that coming back from
 * a lesson finds the list as it was.
 *
 * They are kept here too because React Router 7 changes the address in a transition, which can end
 * after the next key: a box that only showed the address would lose letters.
 */
function useFilters(): [URLSearchParams, (filters: URLSearchParams) => void] {
  const { key } = useLocation();
  const [inAddress, setInAddress] = useSearchParams();
  const [filters, setFilters] = useState(inAddress);
  const [followed, setFollowed] = useState(key);
  // It also changes with the Back button and with the link to the list in the menu
  if (key !== followed) {
    setFollowed(key);
    setFilters(inAddress);
  }

  const replaceFilters = (next: URLSearchParams) => {
    setFilters(next);
    setInAddress(next, { replace: true });
  };
  return [filters, replaceFilters];
}

export default function LessonList() {
  const { language } = useApp().state;
  const { getLessonProgress } = useStudentProgress();
  const [filters, setFilters] = useFilters();
  const searchBox = useRef<HTMLInputElement>(null);
  const text = texts[language];

  // An address written by hand can ask for a topic that does not exist: that is not a filter
  const chosen = (name: string, options: readonly Option[]) =>
    options.find(({ id }) => id === filters.get(name))?.id ?? '';
  const query = filters.get('q') ?? '';
  const topic = chosen('topic', topics);
  const difficulty = chosen('difficulty', difficulties);
  const state = chosen('state', states);

  const isCompleted = ({ id }: LessonEntry) => Boolean(getLessonProgress(id)?.completed);
  const found = searchLessons(query).filter(
    (lesson) =>
      (!topic || lesson.topic === topic) &&
      (!difficulty || lesson.difficulty === difficulty) &&
      (!state || isCompleted(lesson) === (state === 'completed')),
  );

  const change = (name: string) => (value: string) => {
    const next = new URLSearchParams(filters);
    if (value) next.set(name, value);
    else next.delete(name);
    setFilters(next);
  };
  const clear = () => {
    setFilters(new URLSearchParams());
    // The button goes away, and the focus would go with it
    searchBox.current?.focus();
  };

  return (
    <Page lang={language}>
      <h1>{text.title}</h1>
      <p>
        {text.lead} {text.completedCount(lessons.filter(isCompleted).length)}
      </p>

      <Introduction language={language} />

      <Section aria-labelledby="find-title">
        <h2 id="find-title">{text.find}</h2>
        <Filters>
          <Field>
            {text.search}
            <input
              ref={searchBox}
              type="search"
              value={query}
              onChange={(event) => change('q')(event.target.value)}
            />
          </Field>
          <Choice
            label={text.topic}
            any={text.anyTopic}
            value={topic}
            options={topics}
            language={language}
            onChange={change('topic')}
          />
          <Choice
            label={text.difficulty}
            any={text.anyDifficulty}
            value={difficulty}
            options={difficulties}
            language={language}
            onChange={change('difficulty')}
          />
          <Choice
            label={text.state}
            any={text.anyState}
            value={state}
            options={states}
            language={language}
            onChange={change('state')}
          />
        </Filters>
        <p role="status">{text.results(found.length)}</p>
        {(query || topic || difficulty || state) && <Button onClick={clear}>{text.clear}</Button>}
        {found.some((lesson) => lesson.underReview) && <p>{text.aboutReview}</p>}

        {found.length > 0 && (
          // Without the role, Safari does not announce as a list one that has no bullets
          <Lessons role="list" aria-label={text.title}>
            {found.map((lesson) => (
              <LessonCard
                key={lesson.id}
                lesson={lesson}
                language={language}
                completed={isCompleted(lesson)}
              />
            ))}
          </Lessons>
        )}
      </Section>
    </Page>
  );
}
