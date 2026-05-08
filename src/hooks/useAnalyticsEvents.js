import { useCallback } from 'react';
import * as tracker from '@/utils/analyticsTracker';

export const useAnalyticsEvents = () => {
  return {
    trackPageView: useCallback((title, path) => tracker.trackPageView(title, path), []),
    trackEvent: useCallback((name, category, label, value) => tracker.trackEvent(name, category, label, value), []),
    trackFormSubmission: useCallback((formName) => tracker.trackFormSubmission(formName), []),
    trackVideoPlay: useCallback((title, id) => tracker.trackVideoPlay(title, id), []),
    trackGalleryView: useCallback((name) => tracker.trackGalleryView(name), []),
    trackScroll: useCallback((depth) => tracker.trackScroll(depth), []),
    trackTimeOnPage: useCallback((name, time) => tracker.trackTimeOnPage(name, time), []),
    trackNavigation: useCallback((item) => tracker.trackNavigationClick(item), []),
    trackSearch: useCallback((query, count) => tracker.trackSearch(query, count), []),
    trackFilter: useCallback((filter) => tracker.trackFilterApplied(filter), []),
    trackSort: useCallback((sort) => tracker.trackSortApplied(sort), []),
    trackShare: useCallback((platform) => tracker.trackShare(platform), []),
    trackDownload: useCallback((file) => tracker.trackDownload(file), []),
    trackExternalLink: useCallback((url) => tracker.trackExternalLinkClick(url), []),
    trackError: useCallback((error) => tracker.trackError(error), []),
    trackEngagement: useCallback((type) => tracker.trackEngagement(type), []),
    trackPerformance: useCallback((name, time) => tracker.trackPagePerformance(name, time), [])
  };
};

export const useExternalLinkTracking = () => {
  return useCallback((url) => tracker.trackExternalLinkClick(url), []);
};

export const useNavigationTracking = () => {
  return useCallback((item) => tracker.trackNavigationClick(item), []);
};

export const useSearchTracking = () => {
  return useCallback((query, count) => tracker.trackSearch(query, count), []);
};