import ReactGA from 'react-ga4';
import { supabase } from '@/lib/customSupabaseClient';

const getSessionId = () => {
  let sessionId = localStorage.getItem('analytics_session_id');
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    localStorage.setItem('analytics_session_id', sessionId);
  }
  return sessionId;
};

// Dispatch custom event for the Debugger
const dispatchDebugEvent = (type, payload) => {
  if (import.meta.env.DEV) {
    const event = new CustomEvent('analytics_debug', { detail: { type, ...payload, timestamp: new Date().toISOString() } });
    window.dispatchEvent(event);
  }
};

const sendToSupabase = async (type, data) => {
  try {
    const sessionId = getSessionId();
    await supabase.functions.invoke('track-analytics', {
      body: { type, sessionId, data }
    });
  } catch (error) {
    console.error('Failed to send analytics to Supabase:', error);
  }
};

export const trackPageView = (pageTitle, pagePath) => {
  ReactGA.send({ hitType: "pageview", page: pagePath, title: pageTitle });
  sendToSupabase('pageview', { pageTitle, pagePath });
  dispatchDebugEvent('page_view', { pageTitle, pagePath });
};

export const trackEvent = (eventName, eventCategory = 'General', eventLabel = '', eventValue = 0) => {
  ReactGA.event({
    category: eventCategory,
    action: eventName,
    label: eventLabel,
    value: eventValue
  });
  sendToSupabase('event', { eventName, eventCategory, eventLabel, eventValue });
  dispatchDebugEvent('event', { eventName, eventCategory, eventLabel, eventValue });
};

export const trackFormSubmission = (formName) => trackEvent('form_submission', 'Form', formName);
export const trackVideoPlay = (videoTitle, videoID) => trackEvent('video_play', 'Video', `${videoTitle} (${videoID})`);
export const trackGalleryView = (galleryName) => trackEvent('gallery_view', 'Gallery', galleryName);
export const trackDownload = (fileName) => trackEvent('file_download', 'Download', fileName);
export const trackScroll = (scrollDepth) => trackEvent('scroll_depth', 'Engagement', `${scrollDepth}%`);
export const trackTimeOnPage = (pageName, timeInSeconds) => trackEvent('time_on_page', 'Engagement', pageName, timeInSeconds);

// New enhancements
export const trackNavigationClick = (menuItem) => trackEvent('navigation_click', 'Navigation', menuItem);
export const trackSearch = (query, resultsCount = 0) => trackEvent('search', 'Search', query, resultsCount);
export const trackFilterApplied = (filterName) => trackEvent('filter_applied', 'Filter', filterName);
export const trackSortApplied = (sortOption) => trackEvent('sort_applied', 'Sort', sortOption);
export const trackShare = (platform) => trackEvent('share', 'Social', platform);
export const trackExternalLinkClick = (url) => trackEvent('external_link_click', 'Link', url);
export const trackError = (errorMessage) => trackEvent('error', 'System', errorMessage);
export const trackEngagement = (engagementType) => trackEvent('engagement', 'Engagement', engagementType);
export const trackPagePerformance = (pageName, loadTime) => trackEvent('page_performance', 'Performance', pageName, loadTime);