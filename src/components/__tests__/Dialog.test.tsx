import React, { useState } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '../../context/ThemeContext';
import { supportDialogs } from '../../progress/testing';
import { Dialog } from '../Dialog';

let closed: number;

function Page() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button onClick={() => setIsOpen(true)}>Open</button>
      <Dialog
        title="Delete it?"
        isOpen={isOpen}
        onClose={() => {
          closed += 1;
          setIsOpen(false);
        }}
      >
        <button onClick={() => setIsOpen(false)}>Cancel</button>
      </Dialog>
    </>
  );
}

beforeEach(() => {
  closed = 0;
  supportDialogs();
});

test('it has a title, and its content exists only while it is open', async () => {
  render(<Page />, { wrapper: ThemeProvider });
  expect(screen.queryByText('Cancel')).toBeNull();

  await userEvent.click(screen.getByText('Open'));
  expect(screen.getByRole('dialog', { name: 'Delete it?' })).toContainElement(
    screen.getByRole('button', { name: 'Cancel' }),
  );

  await userEvent.click(screen.getByText('Cancel'));
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(screen.queryByText('Cancel')).toBeNull();
});

test('when the browser closes it, the page knows, and it can be opened again', async () => {
  render(<Page />, { wrapper: ThemeProvider });
  await userEvent.click(screen.getByText('Open'));
  // This is what the browser does with Escape
  screen.getByRole<HTMLDialogElement>('dialog').close();
  await waitFor(() => expect(closed).toBe(1));
  expect(screen.queryByText('Cancel')).toBeNull();

  await userEvent.click(screen.getByText('Open'));
  expect(screen.getByRole('dialog', { name: 'Delete it?' })).toBeInTheDocument();
});

test('it opens the same if it is there from the beginning, also with the effects of strict mode', async () => {
  render(
    <React.StrictMode>
      <Dialog title="From the beginning" isOpen onClose={() => (closed += 1)}>
        text
      </Dialog>
    </React.StrictMode>,
    { wrapper: ThemeProvider },
  );
  // Strict mode closes it and opens it again, and the event of the first one comes later
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(screen.getByRole('dialog', { name: 'From the beginning' })).toBeInTheDocument();
  expect(closed).toBe(0);
});
