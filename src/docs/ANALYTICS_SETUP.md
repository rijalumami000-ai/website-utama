# Analytics Setup Guide

This document explains the setup and usage of the comprehensive analytics system for the application.

## 1. Google Analytics 4 (GA4) Setup
1. Go to [Google Analytics](https://analytics.google.com/) and create a new property.
2. Set up a Web Data Stream for your website.
3. Note your **MEASUREMENT_ID** (starts with `G-`).
4. Open `src/main.jsx` and replace `'G-XXXXXXXXXX'` with your actual Measurement ID.

## 2. Supabase Tracking Setup
The application uses a custom Supabase Edge Function (`track-analytics`) to collect primary analytics data (page views, events, sessions) into custom tables (`analytics_sessions`, `analytics_page_views`, `analytics_events`).
- **Edge Function:** Handles data parsing, extracts IP and User Agent, and inserts/updates the database.
- **Utility:** `src/utils/analyticsTracker.js` wraps ReactGA and the Edge Function calls for unified tracking.

## 3. Usage
Use the tracking utility or the custom hook in components: