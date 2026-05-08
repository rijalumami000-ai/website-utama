import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { trackPageView, trackScroll, trackTimeOnPage } from '@/utils/analyticsTracker';

export const useAnalyticsTracking = () => {
  const location = useLocation();
  const startTimeRef = useRef(Date.now());
  const maxScrollRef = useRef(0);

  useEffect(() => {
    // Record page view
    trackPageView(document.title || location.pathname, location.pathname);

    // Reset tracking vars
    startTimeRef.current = Date.now();
    maxScrollRef.current = 0;

    const handleScroll = () => {
      const scrollPosition = window.scrollY + window.innerHeight;
      const totalHeight = document.documentElement.scrollHeight;
      const scrollPercentage = Math.round((scrollPosition / totalHeight) * 100);

      const thresholds = [25, 50, 75, 100];
      for (const threshold of thresholds) {
        if (scrollPercentage >= threshold && maxScrollRef.current < threshold) {
          maxScrollRef.current = threshold;
          trackScroll(threshold);
        }
      }
    };

    const debounceScroll = () => {
      let timeout;
      return () => {
        if (timeout) clearTimeout(timeout);
        timeout = setTimeout(handleScroll, 200);
      };
    };
    
    const debouncedHandler = debounceScroll();
    window.addEventListener('scroll', debouncedHandler);

    return () => {
      window.removeEventListener('scroll', debouncedHandler);
      const timeSpent = Math.round((Date.now() - startTimeRef.current) / 1000);
      trackTimeOnPage(location.pathname, timeSpent);
    };
  }, [location.pathname]);
};