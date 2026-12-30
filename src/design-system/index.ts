/**
 * Pointer Quest Design System - Main Export File
 * 
 * Central export point for all design system components, utilities, and types.
 * This file provides a clean API for consuming the design system throughout the application.
 */

// Theme and configuration
export { 
  theme,
  getLessonTopic,
  getTopicColors,
  getLessonColors,
  getDifficultyColor,
  getTopicName,
  mediaQuery,
  keyframes
} from './theme';

// Multi-theme system
export {
  themes,
  defaultTheme,
  getTheme,
  getSemanticColor,
  generateCSSCustomProperties,
  mediaQueries,
  getThemeAwareStyles,
  getAnimationPreferences,
  getAccessibilityColors
} from './themes';

// Theme types
export type { 
  Theme as BaseTheme,
  ThemeColors,
  LessonTopic,
  LessonDifficulty 
} from './theme';

export type {
  ThemeName,
  Theme
} from './themes';

// Layout Components
export {
  LessonLayout,
  Section,
  SectionTitle,
  TheoryPanel,
  VisualizationPanel,
  StatusDisplay,
  // Additional common components
  Container,
  Title,
  Subtitle,
  Description,
  Header,
  MainContent,
  LeftPanel,
  RightPanel,
  CenterPanel,
  SystemControls,
  SystemButtons,
  SystemButton,
  MetricsDisplay,
  MetricsGrid,
  MetricItem,
  MetricLabel,
  MetricValue,
  TabContainer,
  TabButton,
  TabContent,
  VisualizationSection,
  VisualizationArea,
  ControlsArea,
  ExamplesSection,
  PracticesGrid,
  PracticeCard,
  InsightsContent,
  InsightItem,
  Input,
  CanvasContainer,
  QuizContainer,
  ScoreDisplay,
  SimulationControls,
  PerformanceChart,
  WarningBox,
  BenefitsList,
  ComparisonSelector,
  PatternSelector,
  Grid,
  Flex
} from './components/Layout';

// Button Components
export {
  Button,
  ButtonGroup
} from './components/Button';

// Code Presentation Components
export {
  CodeBlockComponent as CodeBlock
} from './components/CodeBlock';

// Quiz of a lesson
export {
  Quiz
} from './components/Quiz';
export type {
  QuizProps,
  QuizQuestion
} from './components/Quiz';

// Interactive Components
export {
  InteractiveSection,
  CodePlayground,
  LearningObjectives,
  StepExercise,
  MemoryVisualizerControls,
  StepIndicator,
  StatusPanel,
  TimingComparison,
  ComparisonTable,
  SignatureDisplay,
  ConstAnalysisPanel
} from './components/Interactive';

// Educational Components
export {
  AchievementNotification
} from './components/Educational';
export { SuccessBox } from './components/Educational';

// Advanced Educational Components
export {
  UndefinedBehaviorWarning,
  PerformanceComparison,
  CriticalError
} from './components/AdvancedEducational';

// Accessible Components
export {
  ScreenReaderOnly,
  AccessibleHeading
} from './components/AccessibleComponents';

// Performance Components (JSX wrappers)
export {
  PerformanceMonitor,
  PerformancePanel,
  usePerformanceMetrics
} from './components/PerformanceComponents';

// Accessibility Components (JSX wrappers)  
export {
  AccessibilityAnnouncer,
  AccessibilityStatus,
  useAccessibilityAnnouncer
} from './components/AccessibilityComponents';

// Data Display Components
export {
  Card,
  Badge,
  Metric,
  Progress
} from './components/DataDisplay';

// Component prop types
export type {
  ButtonProps,
  CodeBlockProps,
  LessonProgress,
  MemoryState,
  CardProps,
  BadgeProps,
  MetricProps,
  ProgressProps
} from './types/designSystem';

// Utilities (utility classes, not JSX components)
export {
  generateAriaLabel,
  AccessibilityAnnouncer as AccessibilityAnnouncerClass
} from './utils/accessibility';

export {
  PerformanceMonitor as PerformanceMonitorClass
} from './utils/performance';

export {
  responsive
} from './utils/responsive';
