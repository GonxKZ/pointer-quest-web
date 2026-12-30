/* eslint-disable react-hooks/exhaustive-deps */
/**
 * Axe DevTools Integration for Development
 * Automatically runs axe-core accessibility tests and logs results
 */
/* eslint-disable no-console */

import { useEffect } from 'react';
import * as axeCore from 'axe-core';

declare global {
  interface Window {
    runAxeAudit?: (target?: Element) => Promise<axeCore.AxeResults | undefined>;
  }
}

interface AxeDevToolsProps {
  enabled?: boolean;
  runOnMount?: boolean;
  runOnChange?: boolean;
  element?: Element;
  config?: axeCore.RunOptions;
}

export function AxeDevTools({
  enabled = process.env.NODE_ENV === 'development',
  runOnMount = true,
  runOnChange = false,
  element,
  config = {
    rules: {
      'color-contrast': { enabled: true },
      'color-contrast-enhanced': { enabled: true },
      'focus-order-semantics': { enabled: true },
      'hidden-content': { enabled: true },
      'label-title-only': { enabled: true },
      'link-in-text-block': { enabled: true },
      'p-as-heading': { enabled: true },
      'region': { enabled: true },
      'scope-attr-valid': { enabled: true },
      'skip-link': { enabled: true }
    },
    reporter: 'v2'
  }
}: AxeDevToolsProps): null {
  
  const runAxeAudit = async (target: Element = document.body) => {
    if (!enabled) return undefined;
    
    try {
      console.group('🔍 Axe-core Accessibility Audit');
      console.log('Running accessibility tests...');
      
      const axeResults = await axeCore.run(target, config);
      
      // Log summary
      console.log(`✅ Passes: ${axeResults.passes.length}`);
      console.log(`❌ Violations: ${axeResults.violations.length}`);
      console.log(`⚠️ Incomplete: ${axeResults.incomplete.length}`);
      
      // Log violations with details
      if (axeResults.violations.length > 0) {
        console.group('❌ Violations');
        axeResults.violations.forEach((violation) => {
          console.group(`${violation.impact?.toUpperCase() || 'UNKNOWN'}: ${violation.id}`);
          console.log(`Description: ${violation.description}`);
          console.log(`Help: ${violation.help}`);
          console.log(`Help URL: ${violation.helpUrl}`);
          console.log(`Tags: ${violation.tags.join(', ')}`);
          
          violation.nodes.forEach((node, index) => {
            console.group(`Element ${index + 1}`);
            console.log('Target:', node.target);
            console.log('HTML:', node.html);
            console.log('Impact:', node.impact);
            
            if (node.failureSummary) {
              console.log('Failure Summary:', node.failureSummary);
            }
            
            if (node.any.length > 0) {
              console.log('Any checks:', node.any);
            }
            
            if (node.all.length > 0) {
              console.log('All checks:', node.all);
            }
            
            if (node.none.length > 0) {
              console.log('None checks:', node.none);
            }
            
            console.groupEnd();
          });
          
          console.groupEnd();
        });
        console.groupEnd();
      }
      
      // Log incomplete tests
      if (axeResults.incomplete.length > 0) {
        console.group('⚠️ Incomplete Tests');
        axeResults.incomplete.forEach((incomplete) => {
          console.log(`${incomplete.id}: ${incomplete.description}`);
        });
        console.groupEnd();
      }
      
      // Log passes (only in verbose mode)
      if (import.meta.env.VITE_AXE_VERBOSE === 'true' && axeResults.passes.length > 0) {
        console.group('✅ Passed Tests');
        axeResults.passes.forEach((pass) => {
          console.log(`${pass.id}: ${pass.description}`);
        });
        console.groupEnd();
      }
      
      console.groupEnd();
      
      // Return results for further processing
      return axeResults;
      
    } catch (error) {
      console.error('🚨 Axe-core audit failed:', error);
      return undefined;
    }
  };
  
  // Run audit on mount
  useEffect(() => {
    if (enabled && runOnMount) {
      // Delay to allow DOM to fully render
      const timer = setTimeout(() => {
        runAxeAudit(element);
      }, 1000);
      
      return () => clearTimeout(timer);
    }
    return; // Explicit return for else branch
  }, [enabled, runOnMount, element]);
  
  // Run audit on DOM changes
  useEffect(() => {
    if (!enabled || !runOnChange) return;
    
    const observer = new MutationObserver(() => {
      // Debounce the audit calls
      const timer = setTimeout(() => {
        runAxeAudit(element);
      }, 500);
      
      return () => clearTimeout(timer);
    });
    
    observer.observe(element || document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'id', 'role', 'aria-*']
    });
    
    return () => observer.disconnect();
  }, [enabled, runOnChange, element]);
  
  // Add global function for manual testing
  useEffect(() => {
    if (enabled) {
      window.runAxeAudit = runAxeAudit;
      
      // Add keyboard shortcut for manual audit (Ctrl+Shift+A)
      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.ctrlKey && event.shiftKey && event.key === 'A') {
          event.preventDefault();
          runAxeAudit();
        }
      };
      
      document.addEventListener('keydown', handleKeyDown);
      
      return () => {
        delete window.runAxeAudit;
        document.removeEventListener('keydown', handleKeyDown);
      };
    }
    return; // Explicit return for else branch
  }, [enabled]);
  
  // This component doesn't render anything
  return null;
}

export default AxeDevTools;
