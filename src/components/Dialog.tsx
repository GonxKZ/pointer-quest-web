import { useEffect, useId, useRef, type ReactNode } from 'react';
import styled from 'styled-components';

const Box = styled.dialog`
  width: min(32rem, calc(100% - 2rem));
  max-height: calc(100% - 2rem);
  margin: auto;
  padding: 1.5rem;
  border: 1px solid ${({ theme }) => theme.colors.text.secondary};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  /* The surfaces of the dark theme let through what is behind */
  background: ${({ theme }) => theme.colors.text.inverse};
  color: ${({ theme }) => theme.colors.text.primary};
  overflow-wrap: anywhere;

  &::backdrop {
    background: ${({ theme }) => theme.colors.background.overlay};
  }

  h2 {
    margin-bottom: 0.75rem;
    font-size: 1.25rem;
  }
`;

interface DialogProps {
  title: string;
  isOpen: boolean;
  /** Also when the browser closes it, with Escape. */
  onClose: () => void;
  children: ReactNode;
}

/**
 * The browser does the work: the focus starts on the first control and goes back to where it was,
 * the rest of the page does not respond meanwhile, and Escape closes it. When it is closed nothing
 * of it is in the page.
 */
export function Dialog({ title, isOpen, onClose, children }: DialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const element = dialog.current;
    if (!isOpen || !element) return undefined;
    element.showModal();
    return () => element.close();
  }, [isOpen]);

  // The event comes a moment after closing. Strict mode closes it and opens it again in between
  const tellPage = () => {
    if (!dialog.current?.open) onClose();
  };

  return (
    <Box ref={dialog} aria-labelledby={titleId} onClose={tellPage}>
      {isOpen && (
        <>
          <h2 id={titleId}>{title}</h2>
          {children}
        </>
      )}
    </Box>
  );
}
