# Implementation Checklist

- [x] Create Google Analytics account & property
- [x] Obtain Measurement ID (`G-XXXXXXXXXX`)
- [x] Add ID to `.env.local` (`VITE_GOOGLE_ANALYTICS_ID`)
- [x] Initialize ReactGA in `main.jsx`
- [x] Set up Supabase tracking Edge Function
- [x] Implement `analyticsTracker.js` utility
- [x] Add `useAnalyticsTracking` to `App.jsx`
- [x] Add custom hooks (`useAnalyticsEvents.js`)
- [x] Integrate events in `Header.jsx`, `Footer.jsx`, `VideoPage.jsx`, etc.
- [x] Create Admin Analytics Dashboard
- [x] Set up `AnalyticsDebugger` for local testing
- [x] Verify events in GA4 DebugView