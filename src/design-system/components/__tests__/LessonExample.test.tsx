// The lesson of docs/componentes-de-leccion.md, word for word. Here it is compiled and used
import fs from 'fs';
import path from 'path';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppProvider } from '../../../context/AppContext';
// Start of the example
import { CodeBlock, PerformanceMonitor, Quiz, type QuizQuestion } from '../..';

const moveCode = `#include <iostream>
#include <memory>
#include <utility>

int main() {
    auto first = std::make_unique<int>(42);
    auto second = std::move(first);

    std::cout << *second << '\\n';
    std::cout << (first == nullptr) << '\\n';
}`;

const questions: QuizQuestion[] = [
  {
    id: 'moved-from',
    prompt: '¿Qué queda en first después de moverlo?',
    options: ['El mismo entero', 'Un puntero nulo', 'No se puede saber'],
    answer: 1,
    explanation: 'El estándar garantiza que un unique_ptr queda vacío después de moverlo.',
  },
  {
    id: 'releases',
    prompt: '¿Cuántas veces se libera el entero?',
    options: ['Ninguna', 'Una', 'Dos'],
    answer: 1,
    explanation: 'Al terminar main solo lo posee second, y lo libera su destructor.',
  },
];

export default function MoveLesson() {
  return (
    <>
      <CodeBlock
        title="Mover un unique_ptr"
        filename="move.cpp"
        code={moveCode}
        highlightLines={[6]}
        annotations={[
          { line: 7, content: 'El entero cambia de dueño. No se copia.' },
          { line: 10, content: 'Comparar es seguro. Leer *first no lo sería.', type: 'warning' },
        ]}
      />
      <PerformanceMonitor
        metrics={[
          { name: 'Reservas de memoria', value: 1 },
          { name: 'Liberaciones', value: 1 },
        ]}
      />
      <Quiz id="move-unique-ptr" questions={questions} />
    </>
  );
}
// End of the example

describe('the example of the guide for lessons', () => {
  it('is this one', () => {
    const read = (file: string) => fs.readFileSync(path.resolve(__dirname, file), 'utf8');
    const [, here] = read('LessonExample.test.tsx').split('// Start of the example\n');
    const [, guide] = read('../../../../docs/componentes-de-leccion.md').split('```tsx\n');
    expect(guide.split('```\n')[0]).toBe(
      here.split('// End of the example\n')[0].replace("'../..'", "'../design-system'"),
    );
  });

  it('shows its code, its figures and a quiz that can be graded', async () => {
    render(<MoveLesson />, { wrapper: AppProvider });
    expect(screen.getByRole('code').textContent).toBe(moveCode);
    expect(screen.getAllByRole('listitem')[1]).toHaveTextContent('Line 10, warning: Comparar');
    expect(screen.getByText('Reservas de memoria:')).toBeInTheDocument();

    for (const { prompt, answer } of questions) {
      const question = screen.getByRole('group', { name: (name) => name.includes(String(prompt)) });
      await userEvent.click(within(question).getAllByRole('radio')[answer]);
    }
    await userEvent.click(screen.getByRole('button', { name: 'Check the answers' }));
    expect(screen.getByText('100 out of 100')).toBeInTheDocument();
  });
});
