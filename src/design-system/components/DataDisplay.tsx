/**
 * Data Display Components
 * Card, Badge, Metric, Progress components for dashboard and analytics
 *
 * Their colours come from the active theme. A bar that has no name takes the title of its card.
 */

import * as React from 'react';
import styled, { css, keyframes, type DefaultTheme } from 'styled-components';
import { useApp } from '../../context/AppContext';
import { defaultTheme } from '../themes';
import { BadgeVariant, BaseComponentProps } from '../types/designSystem';

const texts = {
  en: { progress: 'Progress' },
  es: { progress: 'Progreso' },
};

interface Themed {
  theme: DefaultTheme;
}

/** Those of the active theme or, where there is no provider, those of the default one. */
export const colorsOf = ({ theme }: Themed): DefaultTheme['colors'] =>
  theme.colors ?? defaultTheme.colors;

/**
 * The theme keeps the colour of each state with its borders. In the light theme they are not dark
 * enough for a text, so here they only paint lines, dots and bars.
 */
export const accentOf = (props: Themed, variant?: string): string => {
  const { border, text } = colorsOf(props);
  switch (variant) {
    case 'success':
      return border.success;
    case 'warning':
      return border.warning;
    case 'error':
    case 'danger':
      return border.error;
    case 'secondary':
      return text.secondary;
    default:
      return border.focus;
  }
};

const borderRadius = '8px';

/** Title of the card around, for the bars that do not bring a name. */
const CardTitle = React.createContext<string | undefined>(undefined);

// ===== CARD COMPONENT =====
export interface CardProps extends BaseComponentProps {
  title?: string;
  variant?: 'default' | 'outlined' | 'elevated' | 'flat';
  padding?: 'none' | 'small' | 'medium' | 'large';
  interactive?: boolean;
  onClick?: () => void;
  'aria-label'?: string;
}

const cardAnimation = keyframes`
  0% { opacity: 0; transform: translateY(4px); }
  100% { opacity: 1; transform: translateY(0); }
`;

const CardContainer = styled.div<{
  $variant: CardProps['variant'];
  $padding: CardProps['padding'];
  $interactive: boolean;
}>`
  background: ${(props) => {
    switch (props.$variant) {
      case 'outlined':
      case 'flat':
        return 'transparent';
      case 'elevated':
        return colorsOf(props).background.elevated;
      default:
        return colorsOf(props).background.surface;
    }
  }};
  color: ${(props) => colorsOf(props).text.primary};

  border: ${(props) =>
    props.$variant === 'flat' ? 'none' : `1px solid ${colorsOf(props).border.primary}`};
  border-radius: ${({ $variant }) => ($variant === 'flat' ? '0' : borderRadius)};

  box-shadow: ${({ $variant }) => {
    switch ($variant) {
      case 'elevated':
        return '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)';
      case 'outlined':
      case 'flat':
        return 'none';
      default:
        return '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)';
    }
  }};

  padding: ${({ $padding }) => {
    switch ($padding) {
      case 'none':
        return '0';
      case 'small':
        return '12px';
      case 'large':
        return '32px';
      default:
        return '20px';
    }
  }};

  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  animation: ${cardAnimation} 0.3s ease-out;

  ${({ $interactive }) =>
    $interactive &&
    css`
      cursor: pointer;

      &:hover {
        transform: translateY(-2px);
        box-shadow:
          0 8px 25px -5px rgba(0, 0, 0, 0.1),
          0 10px 10px -5px rgba(0, 0, 0, 0.04);
      }

      &:active {
        transform: translateY(-1px);
      }

      &:focus-visible {
        outline: 2px solid ${(props) => colorsOf(props).border.focus};
        outline-offset: 2px;
      }
    `}
`;

export const Card: React.FC<CardProps> = ({
  children,
  title,
  variant = 'default',
  padding = 'medium',
  interactive = false,
  className,
  onClick,
  'aria-label': ariaLabel,
  ...props
}) => (
  <CardContainer
    $variant={variant}
    $padding={padding}
    $interactive={interactive}
    className={className}
    onClick={onClick}
    role={onClick ? 'button' : undefined}
    tabIndex={onClick ? 0 : undefined}
    aria-label={ariaLabel}
    onKeyDown={(e) => {
      if (onClick && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        onClick();
      }
    }}
    {...props}
  >
    {title && <h3 style={{ margin: '0 0 16px 0', color: 'inherit' }}>{title}</h3>}
    <CardTitle.Provider value={title}>{children}</CardTitle.Provider>
  </CardContainer>
);

// ===== BADGE COMPONENT =====
export interface BadgeProps extends BaseComponentProps {
  variant?: BadgeVariant;
  size?: 'small' | 'medium' | 'large';
}

const BadgeContainer = styled.span<{
  $variant: BadgeProps['variant'];
  $size: BadgeProps['size'];
}>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4em;
  font-weight: 600;
  border: 1px solid ${(props) => accentOf(props, props.$variant)};
  border-radius: ${borderRadius};
  background: ${(props) => colorsOf(props).background.elevated};
  color: ${(props) => colorsOf(props).text.primary};
  line-height: 1;
  white-space: nowrap;

  font-size: ${({ $size }) => {
    switch ($size) {
      case 'small':
        return '0.75rem';
      case 'large':
        return '1rem';
      default:
        return '0.875rem';
    }
  }};

  padding: ${({ $size }) => {
    switch ($size) {
      case 'small':
        return '4px 8px';
      case 'large':
        return '8px 16px';
      default:
        return '6px 12px';
    }
  }};

  &::before {
    content: '';
    width: 0.5em;
    height: 0.5em;
    border-radius: 50%;
    background: ${(props) => accentOf(props, props.$variant)};
  }
`;

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'medium',
  className,
  ...props
}) => (
  <BadgeContainer $variant={variant} $size={size} className={className} {...props}>
    {children}
  </BadgeContainer>
);

// ===== METRIC COMPONENT =====
export interface MetricProps extends BaseComponentProps {
  label: string;
  value: string | number;
  variant?:
    'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'danger' | 'info';
  change?: {
    value: number;
    type: 'increase' | 'decrease';
    period?: string;
  };
  icon?: React.ReactNode;
  format?: 'number' | 'percentage' | 'time' | 'currency';
}

const MetricContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const MetricHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  color: ${(props) => colorsOf(props).text.secondary};
  font-size: 0.875rem;
  font-weight: 500;
`;

const MetricValue = styled.div`
  color: ${(props) => colorsOf(props).text.primary};
  font-size: 2rem;
  font-weight: 700;
  line-height: 1.2;
`;

const MetricChange = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 0.875rem;
  font-weight: 500;
  color: ${(props) => colorsOf(props).text.secondary};
`;

const ChangeArrow = styled.span<{ $variant: string }>`
  color: ${(props) => accentOf(props, props.$variant)};
`;

const formatValue = (value: string | number, format?: MetricProps['format']): string => {
  if (typeof value === 'string') return value;

  switch (format) {
    case 'percentage':
      return `${value}%`;
    case 'time': {
      const hours = Math.floor(value / 3600);
      const minutes = Math.floor((value % 3600) / 60);
      if (hours > 0) return `${hours}h ${minutes}m`;
      return `${minutes}m`;
    }
    case 'currency':
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
      }).format(value);
    case 'number':
    default:
      return new Intl.NumberFormat().format(value);
  }
};

export const Metric: React.FC<MetricProps> = ({
  label,
  value,
  variant: _variant = 'default',
  change,
  icon,
  format,
  className,
  ...props
}) => (
  <MetricContainer className={className} {...props}>
    <MetricHeader>
      {icon}
      {label}
    </MetricHeader>
    <MetricValue>{formatValue(value, format)}</MetricValue>
    {change && (
      <MetricChange>
        <ChangeArrow aria-hidden="true" $variant={change.type === 'increase' ? 'success' : 'error'}>
          {change.type === 'increase' ? '↗' : '↘'}
        </ChangeArrow>
        <span>{`${change.type === 'increase' ? '+' : '−'}${Math.abs(change.value)}%`}</span>
        {change.period && <span>vs {change.period}</span>}
      </MetricChange>
    )}
  </MetricContainer>
);

// ===== PROGRESS COMPONENT =====
export interface ProgressProps extends BaseComponentProps {
  value: number;
  max?: number;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error' | 'danger' | 'info';
  size?: 'small' | 'medium' | 'large';
  showLabel?: boolean;
  /** Written over the bar. It is also its name, unless there is an `aria-label`. */
  label?: string;
  /** Name of a bar whose label is already written next to it. */
  'aria-label'?: string;
  animated?: boolean;
}

const progressAnimation = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;

const ProgressContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
`;

const ProgressLabel = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.875rem;
  font-weight: 500;
  color: ${(props) => colorsOf(props).text.secondary};
`;

const ProgressTrack = styled.div<{ $size: ProgressProps['size'] }>`
  width: 100%;
  background: ${(props) => colorsOf(props).background.active};
  border-radius: ${borderRadius};
  overflow: hidden;

  height: ${({ $size }) => {
    switch ($size) {
      case 'small':
        return '4px';
      case 'large':
        return '12px';
      default:
        return '8px';
    }
  }};
`;

const ProgressFill = styled.div<{
  $variant: ProgressProps['variant'];
  $animated: boolean;
}>`
  height: 100%;
  transition: width 0.5s cubic-bezier(0.4, 0, 0.2, 1);
  border-radius: inherit;

  background: ${(props) => {
    const color = accentOf(props, props.$variant);
    if (props.$animated) {
      return `linear-gradient(45deg, ${color} 25%, transparent 25%, transparent 50%, ${color} 50%, ${color} 75%, transparent 75%, transparent)`;
    }
    return color;
  }};

  ${({ $animated }) =>
    $animated &&
    css`
      background-size: 20px 20px;
      animation: ${progressAnimation} 2s linear infinite;
    `}
`;

export const Progress: React.FC<ProgressProps> = ({
  value,
  max = 100,
  variant = 'default',
  size = 'medium',
  showLabel = true,
  label,
  'aria-label': ariaLabel,
  animated = false,
  className,
  ...props
}) => {
  const { language } = useApp().state;
  const cardTitle = React.useContext(CardTitle);
  const percentage = max > 0 ? Math.min(Math.max((value / max) * 100, 0), 100) : 0;
  const shown = Math.round(percentage);

  return (
    <ProgressContainer className={className} {...props}>
      {showLabel && (
        <ProgressLabel>
          <span>{label}</span>
          <span>{`${shown}%`}</span>
        </ProgressLabel>
      )}
      <ProgressTrack
        $size={size}
        role="progressbar"
        aria-label={ariaLabel || label || cardTitle || texts[language].progress}
        aria-valuenow={shown}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <ProgressFill $variant={variant} $animated={animated} style={{ width: `${percentage}%` }} />
      </ProgressTrack>
    </ProgressContainer>
  );
};
