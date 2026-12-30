// What the four pages about the student share
import { useLayoutEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { useApp } from '../context/AppContext';
import { useStudentProgress } from '../context/StudentProgressContext';
import StorageNotice from './StorageNotice';
import { Actions, Button } from './controls';
import { downloadProgress } from './files';

export const TextLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  /* As in the buttons */
  margin: 0;
  color: inherit;
`;

/** The one thing that the page suggests doing next. */
export const MainLink = styled(TextLink)`
  padding: 0.5rem 1.25rem;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  background: ${({ theme }) => theme.colors.text.primary};
  color: ${({ theme }) => theme.colors.text.inverse};
  font-weight: 600;
  text-decoration: none;
`;

export const Muted = styled.p`
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const Frame = styled.div`
  width: 100%;
  max-width: 68rem;
  margin: 0 auto;
  padding: 2rem clamp(0.75rem, 4vw, 2rem) 6rem;
  overflow-wrap: anywhere;

  > header {
    display: grid;
    gap: 0.5rem;
  }

  h1 {
    font-size: clamp(1.75rem, 6vw, 2.5rem);
    line-height: 1.2;
  }

  section {
    display: grid;
    gap: 1rem;
    align-content: start;
    margin-top: 2.5rem;
    padding-top: 1.5rem;
    border-top: 1px solid ${({ theme }) => theme.colors.border.primary};
  }

  h2 {
    font-size: 1.25rem;
  }

  summary {
    padding: 0.5rem 0;
    cursor: pointer;
  }

  /* It has to be there before it says something, but until then it leaves no gap */
  [role='status']:empty {
    margin-top: -1rem;
  }
`;

export const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-variant-numeric: tabular-nums;
  /* With the rule of the page the columns would get narrower than their words */
  overflow-wrap: normal;

  caption {
    padding-bottom: 0.5rem;
    text-align: left;
  }

  th,
  td {
    padding: 0.5rem 0.75rem 0.5rem 0;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border.primary};
    text-align: left;
    vertical-align: middle;
  }

  thead th {
    color: ${({ theme }) => theme.colors.text.secondary};
    font-weight: 400;
  }

  @media (max-width: 30rem) {
    font-size: 0.875rem;

    th,
    td {
      padding-right: 0.5rem;
    }
  }
`;

/** Some figures with their names, one next to the other. */
export const Figures = styled.dl`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 9rem), auto));
  gap: 1.25rem 2rem;

  dt {
    color: ${({ theme }) => theme.colors.text.secondary};
  }

  dd {
    font-size: 1.5rem;
    font-weight: 600;
  }
`;

const student = { en: 'Student', es: 'Estudiante' };

interface PageProps {
  title: string;
  intro: string;
  children: ReactNode;
}

export function Page({ title, intro, children }: PageProps) {
  const { language } = useApp().state;
  const { profile, storageProblem, hasUnsavedChanges, exportProgress, closeStorageNotice } =
    useStudentProgress();

  // It is explained here, so the floating one would only repeat it
  useLayoutEffect(closeStorageNotice, [closeStorageNotice]);

  return (
    <Frame>
      <header>
        <h1>{title}</h1>
        {profile.name && (
          <p>
            {student[language]}: <strong>{profile.name}</strong>
          </p>
        )}
        <Muted>{intro}</Muted>
      </header>
      {storageProblem && (
        <StorageNotice
          problem={storageProblem}
          onDownload={hasUnsavedChanges ? () => downloadProgress(exportProgress()) : undefined}
        />
      )}
      {children}
    </Frame>
  );
}

interface ChoicesProps<T extends string> {
  label: string;
  options: Array<{ id: T; name: string }>;
  chosen: T;
  onChoose: (id: T) => void;
}

/** Buttons where one is always pressed. */
export const Choices = <T extends string>({
  label,
  options,
  chosen,
  onChoose,
}: ChoicesProps<T>) => (
  <Actions role="group" aria-label={label}>
    {options.map(({ id, name }) => (
      <Button key={id} type="button" aria-pressed={id === chosen} onClick={() => onChoose(id)}>
        {name}
      </Button>
    ))}
  </Actions>
);
