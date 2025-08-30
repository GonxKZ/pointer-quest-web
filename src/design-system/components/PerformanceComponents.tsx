/**
 * Performance Components for Design System
 * 
 * JSX wrappers for performance monitoring utilities used in lessons
 */

import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { PerformanceMonitor as PerformanceMonitorClass } from '../utils/performance';

// Types for component props
interface PerformanceMetric {
  name?: string;
  label?: string;
  value: string | number;
  color?: string;
}

interface PerformanceMonitorProps {
  metrics?: PerformanceMetric[];
  className?: string;
  visible?: boolean;
}

interface PerformancePanelProps {
  title?: string;
  children?: React.ReactNode;
  className?: string;
}

// Styled components
const MonitorContainer = styled.div`
  background: rgba(15, 23, 42, 0.9);
  border: 1px solid rgba(71, 85, 105, 0.3);
  border-radius: 8px;
  padding: 1rem;
  font-family: 'Fira Code', monospace;
  font-size: 0.9rem;
  color: #e2e8f0;
  backdrop-filter: blur(8px);
`;

const MonitorTitle = styled.h4`
  margin: 0 0 0.75rem 0;
  color: #60a5fa;
  font-size: 1rem;
  font-weight: 600;
`;

const MetricRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.375rem 0;
  border-bottom: 1px solid rgba(71, 85, 105, 0.2);
  
  &:last-child {
    border-bottom: none;
  }
`;

const MetricLabel = styled.span`
  color: #94a3b8;
  font-weight: 500;
`;

const MetricValue = styled.span<{ color?: string }>`
  color: ${props => props.color || '#22d3ee'};
  font-family: 'Fira Code', monospace;
  font-weight: 600;
`;

const PanelContainer = styled.div`
  background: linear-gradient(135deg, rgba(15, 23, 42, 0.95), rgba(30, 41, 59, 0.95));
  border: 1px solid rgba(71, 85, 105, 0.3);
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(12px);
`;

const PanelTitle = styled.h3`
  margin: 0 0 1rem 0;
  color: #f1f5f9;
  font-size: 1.25rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  
  &::before {
    content: "⚡";
    font-size: 1.1em;
  }
`;

// Main PerformanceMonitor component
export const PerformanceMonitor: React.FC<PerformanceMonitorProps> = ({ 
  metrics = [], 
  className,
  visible = true 
}) => {
  const [realTimeMetrics, setRealTimeMetrics] = useState<PerformanceMetric[]>([]);
  
  useEffect(() => {
    if (!visible) return;
    
    const monitor = PerformanceMonitorClass.getInstance();
    
    // If no metrics provided, show default system metrics
    if (metrics.length === 0) {
      const updateMetrics = () => {
        const memoryUsage = monitor.getMemoryUsage();
        const defaultMetrics: PerformanceMetric[] = [
          { name: 'Memory Usage', value: `${memoryUsage.toFixed(1)} MB` },
          { name: 'Performance Score', value: `${monitor.calculatePerformanceScore(16).toFixed(0)}/100` }
        ];
        setRealTimeMetrics(defaultMetrics);
      };
      
      updateMetrics();
      const interval = setInterval(updateMetrics, 1000);
      
      return () => clearInterval(interval);
    } else {
      setRealTimeMetrics(metrics);
      return; // Explicit return for the else branch
    }
  }, [metrics, visible]);
  
  if (!visible) return null;
  
  const displayMetrics = metrics.length > 0 ? metrics : realTimeMetrics;
  
  return (
    <MonitorContainer className={className}>
      <MonitorTitle>Performance Monitor</MonitorTitle>
      {displayMetrics.map((metric, index) => {
        const label = metric.name || metric.label || 'Unknown';
        return (
          <MetricRow key={`${label}-${index}`}>
            <MetricLabel>{label}:</MetricLabel>
            <MetricValue color={metric.color}>{metric.value}</MetricValue>
          </MetricRow>
        );
      })}
    </MonitorContainer>
  );
};

// Performance panel for more complex layouts
export const PerformancePanel: React.FC<PerformancePanelProps> = ({
  title = "Performance Analysis",
  children,
  className
}) => {
  return (
    <PanelContainer className={className}>
      <PanelTitle>{title}</PanelTitle>
      {children}
    </PanelContainer>
  );
};

// Hook for performance monitoring in components
export const usePerformanceMetrics = (componentName: string) => {
  const [metrics, setMetrics] = useState<PerformanceMetric[]>([]);
  
  useEffect(() => {
    const monitor = PerformanceMonitorClass.getInstance();
    
    const updateMetrics = () => {
      const avgMetrics = monitor.getAverageMetrics(componentName);
      if (avgMetrics) {
        const newMetrics: PerformanceMetric[] = [
          { name: 'Avg Render Time', value: `${avgMetrics.time.toFixed(2)} ms` },
          { name: 'Memory Usage', value: `${avgMetrics.memory.toFixed(1)} MB` },
          { name: 'Performance Score', value: `${avgMetrics.score.toFixed(0)}/100` }
        ];
        setMetrics(newMetrics);
      }
    };
    
    updateMetrics();
    const interval = setInterval(updateMetrics, 2000);
    
    return () => clearInterval(interval);
  }, [componentName]);
  
  return metrics;
};

const PerformanceExports = {
  PerformanceMonitor,
  PerformancePanel,
  usePerformanceMetrics
};

export default PerformanceExports;
