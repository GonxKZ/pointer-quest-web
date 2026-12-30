import styled from 'styled-components';

/** The one of the design system only has colors for a dark background. This one takes them from the theme. */
export const Button = styled.button`
  /* On narrow screens the application gives it one, which takes it out of line with the text */
  margin: 0;
  padding: 0.5rem 1rem;
  border: 1px solid ${({ theme }) => theme.colors.text.secondary};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  background: ${({ theme }) => theme.colors.background.surface};
  color: ${({ theme }) => theme.colors.text.primary};
  font: inherit;
  cursor: pointer;

  &:hover {
    background: ${({ theme }) => theme.colors.background.hover};
  }

  &[aria-pressed='true'] {
    background: ${({ theme }) => theme.colors.text.primary};
    color: ${({ theme }) => theme.colors.text.inverse};
  }
`;

export const DangerButton = styled(Button)`
  border-color: ${({ theme }) => theme.colors.border.error};
`;

export const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
`;
