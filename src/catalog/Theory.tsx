import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { useApp } from '../context/AppContext';
import TheoryText from './TheoryText';
import type { LessonContent } from './types';

/** In the language of the application. */
const messages = {
  es: {
    loading: 'Descargando el texto…',
    failed: 'No se ha podido descargar el texto. Comprueba la conexión.',
    retry: 'Volver a intentarlo',
    onlyIn: { es: 'Este texto solo está en español.', en: 'Este texto solo está en inglés.' },
  },
  en: {
    loading: 'Downloading the text…',
    failed: 'The text could not be downloaded. Check your connection.',
    retry: 'Try again',
    onlyIn: {
      es: 'This text is only available in Spanish.',
      en: 'This text is only available in English.',
    },
  },
};

/** In the language of the text. */
const labels = {
  es: { example: 'Ejemplo', code: 'Código del ejemplo', exercises: 'Ejercicios' },
  en: { example: 'Example', code: 'Code of example', exercises: 'Exercises' },
};

const Text = styled.div`
  line-height: 1.6;

  p,
  ul,
  ol {
    max-width: 42rem;
    margin: 0 0 1rem;
  }

  ul,
  ol {
    padding-left: 1.5rem;
  }

  code {
    font-family: ${({ theme }) => theme.typography.fontFamily.code};
    font-size: 0.9em;
  }

  p code,
  li code {
    overflow-wrap: anywhere;
  }
`;

const SectionTitle = styled.h3`
  margin: 2rem 0 0.5rem;
  font-size: 1.125rem;
  line-height: 1.3;
`;

const PartTitle = styled.h4`
  margin: 1.5rem 0 0.5rem;
  font-size: 1rem;
  line-height: 1.3;
`;

const Code = styled.pre`
  overflow-x: auto;
  margin: 0 0 1rem;
  padding: 1rem;
  border: 1px solid ${({ theme }) => theme.colors.border.primary};
  line-height: 1.5;
`;

interface TheoryProps {
  /** What getContentLoader gives. It is called when this appears */
  load: () => Promise<LessonContent>;
  /** The level of the headings of its sections */
  headingLevel: 3 | 4;
}

/** The theory, the examples and the exercises of a lesson. */
export default function Theory({ load, headingLevel }: TheoryProps) {
  const { language } = useApp().state;
  const [content, setContent] = useState<LessonContent | 'failed'>();
  const [attempt, setAttempt] = useState(1);

  useEffect(() => {
    load().then(setContent, () => setContent('failed'));
  }, [load, attempt]);

  const retry = () => {
    setContent(undefined);
    setAttempt(attempt + 1);
  };

  const message = messages[language];
  if (!content) return <p>{message.loading}</p>;
  if (content === 'failed') {
    return (
      <p role="alert">
        {message.failed} <button onClick={retry}>{message.retry}</button>
      </p>
    );
  }

  // There may be only one language, and it may not be the one of the application
  const other = language === 'es' ? 'en' : 'es';
  const written = content[language] ? language : other;
  const label = labels[written];
  const sectionTag = headingLevel === 3 ? 'h3' : 'h4';
  const partTag = headingLevel === 3 ? 'h4' : 'h5';

  return (
    <>
      {written !== language && <p>{message.onlyIn[written]}</p>}
      <Text lang={written}>
        {content[written]?.map(({ title, theory, examples = [], exercises = [] }) => (
          <section key={title}>
            <SectionTitle as={sectionTag}>{title}</SectionTitle>
            <TheoryText blocks={theory} />
            {examples.map(({ code, explanation }, index) => (
              <section key={index}>
                <PartTitle as={partTag}>
                  {label.example} {index + 1}
                </PartTitle>
                {/* It scrolls sideways, and without a tab stop the keyboard could not do it */}
                <Code tabIndex={0} role="group" aria-label={`${label.code} ${index + 1}`}>
                  <code>{code}</code>
                </Code>
                <TheoryText blocks={explanation} />
              </section>
            ))}
            {exercises.length > 0 && (
              <>
                <PartTitle as={partTag}>{label.exercises}</PartTitle>
                <TheoryText blocks={[exercises]} />
              </>
            )}
          </section>
        ))}
      </Text>
    </>
  );
}
