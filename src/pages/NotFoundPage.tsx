import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { useApp } from '../context/AppContext';

const texts = {
  es: {
    title: 'Esta página no existe',
    explanation: 'Puede que la dirección esté mal escrita o que la página haya cambiado de sitio.',
    home: 'Ir a la portada',
    lessons: 'Ver todas las lecciones',
  },
  en: {
    title: 'This page does not exist',
    explanation: 'The address may be misspelled, or the page may have moved.',
    home: 'Go to the home page',
    lessons: 'See all the lessons',
  },
};

const Page = styled.div`
  width: 100%;
  max-width: 42rem;
  margin: 0 auto;
  padding: 3rem clamp(1rem, 4vw, 2rem);
  color: ${({ theme }) => theme.colors.text.primary};

  h1 {
    margin-bottom: 0.5rem;
    font-size: 2rem;
    line-height: 1.2;
  }

  ul {
    margin-top: 1.5rem;
    list-style: none;
  }

  a {
    display: flex;
    align-items: center;
    margin: 0;
    color: ${({ theme }) => theme.colors.text.primary};
  }
`;

export default function NotFoundPage() {
  const { language } = useApp().state;
  const text = texts[language];
  return (
    <Page lang={language}>
      <h1>{text.title}</h1>
      <p>{text.explanation}</p>
      <ul>
        <li>
          <Link to="/">{text.home}</Link>
        </li>
        <li>
          <Link to="/lessons">{text.lessons}</Link>
        </li>
      </ul>
    </Page>
  );
}
