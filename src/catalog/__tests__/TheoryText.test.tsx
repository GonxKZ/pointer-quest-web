import { render, screen } from '@testing-library/react';
import TheoryText from '../TheoryText';

test('paragraphs, lists and steps keep their order', () => {
  render(<TheoryText blocks={['Antes', ['uno', 'dos'], { steps: ['primero', 'segundo'] }]} />);

  expect(screen.getByText('Antes', { selector: 'p' })).toBeInTheDocument();
  expect(screen.getByText('uno', { selector: 'ul > li' })).toBeInTheDocument();
  expect(screen.getByText('primero', { selector: 'ol > li' })).toBeInTheDocument();
  expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
    'uno',
    'dos',
    'primero',
    'segundo',
  ]);
});

test('`code` and **strong** text lose their marks, also one inside the other', () => {
  const { container } = render(
    <TheoryText blocks={['Usa `T**` y **nunca `delete p` a mano**: 2 * 3 * 4']} />,
  );

  expect(container).toHaveTextContent('Usa T** y nunca delete p a mano: 2 * 3 * 4');
  expect(screen.getByText('T**', { selector: 'code' })).toBeInTheDocument();
  expect(screen.getByText('delete p', { selector: 'strong > code' })).toBeInTheDocument();
});
