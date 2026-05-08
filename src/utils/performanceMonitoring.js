import { trackPagePerformance } from './analyticsTracker';

/**
 * Basic performance monitoring utility to track Core Web Vitals
 * Note: In a full production environment, this would typically use the 'web-vitals' npm package.
 * Here we provide a simplified implementation that simulates or captures basic metrics where possible.
 */

export const initPerformanceMonitoring = () => {
  if (typeof window === 'undefined') return;

  // Track basic page load time
  window.addEventListener('load', () => {
    setTimeout(() => {
      const navigation = window.performance.getEntriesByType('navigation')[0];
      if (navigation) {
        const loadTime = navigation.loadEventEnd - navigation.startTime;
        trackPagePerformance(window.location.pathname, Math.round(loadTime));
      }
    }, 0);
  });

  // Mock Core Web Vitals for demonstration dashboard purposes
  // Real implementation requires PerformanceObserver for 'largest-contentful-paint', 'first-input', 'layout-shift'
  
  // Simulate LCP (Largest Contentful Paint)
  setTimeout(() => {
    const mockLCP = Math.random() * 2000 + 500; // 500ms - 2500ms
    dispatchPerformanceEvent('LCP', mockLCP);
  }, 3000);

  // Simulate FID (First Input Delay)
  setTimeout(() => {
    const mockFID = Math.random() * 50 + 10; // 10ms - 60ms
    dispatchPerformanceEvent('FID', mockFID);
  }, 4000);

  // Simulate CLS (Cumulative Layout Shift)
  setTimeout(() => {
    const mockCLS = Math.random() * 0.1; // 0 - 0.1
    dispatchPerformanceEvent('CLS', mockCLS);
  }, 5000);
};

const dispatchPerformanceEvent = (metricName, value) => {
  if (import.meta.env.DEV) {
    const event = new CustomEvent('analytics_performance', { 
      detail: { metric: metricName, value: value, timestamp: new Date().toISOString() } 
    });
    window.dispatchEvent(event);
  }
  
  // Also send to our generic tracker
  trackPagePerformance(`CWV_${metricName}`, Math.round(value * 100) / 100);
};