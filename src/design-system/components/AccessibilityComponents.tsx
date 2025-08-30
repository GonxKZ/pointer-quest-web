/**
 * Accessibility Components for Design System
 * 
 * JSX wrappers for accessibility utilities used in lessons
 */

import React, { useEffect, useRef } from 'react';
import { AccessibilityAnnouncer as AccessibilityAnnouncerClass } from '../utils/accessibility';

// Types for component props
interface AccessibilityAnnouncerProps {
  message?: string;
  priority?: 'polite' | 'assertive';
  children?: React.ReactNode;
  className?: string;
}

interface AccessibilityStatusProps {
  status: string;
  type?: 'info' | 'success' | 'warning' | 'error';
  className?: string;
}

// Main AccessibilityAnnouncer component
export const AccessibilityAnnouncer: React.FC<AccessibilityAnnouncerProps> = ({ 
  message, 
  priority = 'polite',
  children,
  className 
}) => {
  const announcerRef = useRef<AccessibilityAnnouncerClass | null>(null);
  
  useEffect(() => {
    announcerRef.current = AccessibilityAnnouncerClass.getInstance();
  }, []);
  
  useEffect(() => {
    if (message && announcerRef.current) {
      announcerRef.current.announce(message, priority);
    }
  }, [message, priority]);
  
  // This component doesn't render anything visible - it's purely for accessibility
  return (
    <>
      {children && (
        <div className={className} aria-live={priority} aria-atomic="true">
          {children}
        </div>
      )}
    </>
  );
};

// Component for announcing status changes
export const AccessibilityStatus: React.FC<AccessibilityStatusProps> = ({
  status,
  type = 'info',
  className
}) => {
  const announcerRef = useRef<AccessibilityAnnouncerClass | null>(null);
  
  useEffect(() => {
    announcerRef.current = AccessibilityAnnouncerClass.getInstance();
  }, []);
  
  useEffect(() => {
    if (status && announcerRef.current) {
      switch (type) {
        case 'error':
          announcerRef.current.announceError(status);
          break;
        case 'success':
          announcerRef.current.announceSuccess(status);
          break;
        default:
          announcerRef.current.announce(status, 'polite');
          break;
      }
    }
  }, [status, type]);
  
  return (
    <div 
      className={className}
      role="status"
      aria-live={type === 'error' ? 'assertive' : 'polite'}
      aria-atomic="true"
      style={{ 
        position: 'absolute',
        width: '1px',
        height: '1px',
        padding: 0,
        margin: '-1px',
        overflow: 'hidden',
        clip: 'rect(0, 0, 0, 0)',
        whiteSpace: 'nowrap',
        border: 0
      }}
    >
      {status}
    </div>
  );
};

// Hook for using accessibility announcer in components
export const useAccessibilityAnnouncer = () => {
  const announcerRef = useRef<AccessibilityAnnouncerClass | null>(null);
  
  useEffect(() => {
    announcerRef.current = AccessibilityAnnouncerClass.getInstance();
  }, []);
  
  const announce = (message: string, priority: 'polite' | 'assertive' = 'polite') => {
    announcerRef.current?.announce(message, priority);
  };
  
  const announceInteraction = (action: string, result: string) => {
    announcerRef.current?.announceInteraction(action, result);
  };
  
  const announceError = (error: string) => {
    announcerRef.current?.announceError(error);
  };
  
  const announceSuccess = (success: string) => {
    announcerRef.current?.announceSuccess(success);
  };
  
  return {
    announce,
    announceInteraction,
    announceError,
    announceSuccess
  };
};

const AccessibilityExports = {
  AccessibilityAnnouncer,
  AccessibilityStatus,
  useAccessibilityAnnouncer
};

export default AccessibilityExports;
