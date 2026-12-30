import styled from 'styled-components';
import { theme } from '../../design-system/theme';

const { colors, spacing, borderRadius, typography } = theme;

/** The space around what a box holds: 20 pixels, and 12 in a phone. */
const inset = 'clamp(0.75rem, 3vw, 1.25rem)';

/**
 * The look of the class names that twenty lessons write: 43, 46, 96, 98 to 105 and 108 to 116. Each one had them in a
 * <style> of its own, and lost it when the design system came. The rules stay inside this element because lessons 117
 * and 118 use some of the same names for something else.
 */
export default styled.div`
  &.lesson-container {
    max-width: 1200px;
    margin: 0 auto;
    padding: ${inset};
  }

  > h2,
  .lesson-header {
    margin-bottom: ${spacing[8]};
    text-align: center;
  }

  > h2,
  .lesson-header h1 {
    color: ${colors.primary[500]};
    font-size: ${typography.fontSize['3xl']};
  }

  .lesson-description {
    max-width: 50rem;
    margin: ${spacing[4]} auto 0;
    font-size: ${typography.fontSize.lg};
  }

  p,
  li,
  .description {
    color: ${colors.text.secondary};
    line-height: ${typography.lineHeight.relaxed};
  }

  .content-container,
  .lesson-content {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: ${spacing[8]};
  }

  .visualization-section,
  .examples-section,
  .theory-section,
  .concept-section,
  .key-concepts-section,
  .best-practices,
  .advanced-techniques,
  .advanced-topics,
  .warning-section,
  .expert-insights,
  .expert-insights-section,
  .mastery-achievement,
  .journey-complete,
  .museum-introduction,
  .ub-prevention-toolkit,
  .danger-levels,
  .museum-conclusion {
    padding: ${inset};
    background: ${colors.background.secondary};
    border-radius: ${borderRadius.xl};
  }

  .visualization-container {
    margin-bottom: ${spacing[8]};
    background: ${colors.background.secondary};
    border-radius: ${borderRadius.xl};
  }

  .visualization-container,
  .canvas-container {
    overflow: hidden;
  }

  .version-info,
  .callback-info,
  .pattern-info,
  .code-block {
    h2 {
      font-size: ${typography.fontSize.lg};
    }
  }

  .metrics-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: ${spacing[3]};
  }

  .metric {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: ${spacing[2]};
    padding: ${spacing[3]};
    background: ${colors.background.tertiary};
    border-left: 4px solid ${colors.primary[500]};
    border-radius: ${borderRadius.md};
  }

  .metric-label {
    font-weight: ${typography.fontWeight.medium};
  }

  .metric-value {
    color: ${colors.success};
    font-size: ${typography.fontSize.lg};
    font-weight: ${typography.fontWeight.bold};
  }

  .selected-callback,
  .selected-pattern {
    margin-top: ${spacing[4]};
    padding: ${spacing[3]};
    background: ${colors.background.tertiary};
    border-radius: ${borderRadius.md};
  }

  .example-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: ${spacing[1]};
    margin-bottom: ${spacing[4]};
  }

  .tab,
  .tab-button {
    padding: ${spacing[3]} ${spacing[4]};
    background: ${colors.background.elevated};
    border: none;
    border-radius: ${borderRadius.md} ${borderRadius.md} 0 0;
    color: ${colors.text.primary};
    font-weight: ${typography.fontWeight.medium};
    cursor: pointer;

    &:hover {
      background: ${colors.border.primary};
    }

    &.active {
      background: ${colors.primary[500]};
      color: ${colors.primary[900]};
    }
  }

  .example-content {
    overflow: hidden;
    border: 1px solid ${colors.border.primary};
    border-radius: 0 ${borderRadius.md} ${borderRadius.md} ${borderRadius.md};
  }

  .code-block {
    background: ${colors.background.code};
    color: ${colors.text.code};

    h2 {
      margin: 0;
      padding: ${inset};
      border-bottom: 1px solid ${colors.border.primary};
    }
  }

  /* The long lines of a phone go on below, so nothing is left out of sight */
  pre {
    padding: ${inset};
    font: ${typography.fontSize.sm} / ${typography.lineHeight.normal} ${typography.fontFamily.code};
    white-space: break-spaces;
    overflow-wrap: anywhere;
  }

  .explanation {
    padding: ${inset};
  }

  .concept-grid,
  .concepts-grid,
  .techniques-grid,
  .warning-content,
  .pattern-grid,
  .toolkit-grid,
  .danger-classification,
  .achievement-content,
  .insights-content,
  &.benefits {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr));
    gap: ${spacing[5]};
  }

  .concept-card,
  .technique-item,
  .warning-item,
  .warning-banner,
  .pattern-card,
  .tool-category,
  .danger-level,
  .achievement-badge,
  .mastery-skills,
  .key-takeaways,
  .practice-card,
  .insight-item,
  .insight-box,
  .benefit {
    --accent: ${colors.primary[500]};
    padding: ${inset};
    background: ${colors.background.tertiary};
    border-left: 4px solid var(--accent);
    border-radius: ${borderRadius.lg};

    h2 {
      margin-bottom: ${spacing[3]};
      font-size: ${typography.fontSize.lg};
    }

    strong {
      display: block;
    }
  }

  .practice-card,
  .danger,
  .error,
  .critical {
    --accent: ${colors.error};
  }

  .warning-item,
  .warning-banner,
  .warning,
  .high {
    --accent: ${colors.warning};
  }

  .insight-item,
  .modern {
    --accent: ${colors.topics.atomic.primary};
  }

  .implementation,
  .medium {
    --accent: ${colors.secondary[500]};
  }

  ul {
    padding-left: ${spacing[5]};
  }

  .best-practices,
  .concept-card,
  .pattern-card,
  .practice-card,
  .mastery-skills {
    ul {
      list-style: '✓  ';
    }

    li::marker {
      color: ${colors.success};
    }
  }

  .icon,
  .technique-icon,
  .danger-icon,
  .badge-icon {
    font-size: ${typography.fontSize['2xl']};
  }

  .completion-message,
  .conclusion-content,
  .final-wisdom {
    margin-top: ${spacing[4]};
  }

  &.benefits,
  &.bars {
    margin: ${spacing[5]} 0;
  }

  .title {
    color: ${colors.primary[500]};
    font-weight: ${typography.fontWeight.bold};
  }

  &.bars {
    padding: ${inset};
    background: ${colors.background.tertiary};
    border-radius: ${borderRadius.lg};
  }

  .bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    margin: ${spacing[3]} 0;
  }

  .label {
    width: 200px;
  }

  .bar-fill {
    max-width: 100%;
    padding: ${spacing[1]} ${spacing[3]};
    border-radius: ${borderRadius.lg};
    color: ${colors.primary[900]};
    font-size: ${typography.fontSize.sm};
    font-weight: ${typography.fontWeight.bold};
  }
`;
