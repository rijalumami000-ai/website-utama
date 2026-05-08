# Comprehensive Analytics Verification Checklist

## Setup Verification
*   [ ] Ensure `VITE_GOOGLE_ANALYTICS_ID=G-1Y6FP02G5N` is in `.env.local`.
*   [ ] Verify `gtag.js` script is present in `<head>` of `index.html`.
*   [ ] Verify `ReactGA.initialize('G-1Y6FP02G5N')` is called in `src/main.jsx`.

## Data Flow Verification
*   [ ] Open Browser DevTools -> Network tab.
*   [ ] Filter by `collect` (Google Analytics payload).
*   [ ] Reload the page. Ensure a `collect?v=2...` request fires with status 200 or 204.
*   [ ] Check the `tid` parameter in the payload matches `G-1Y6FP02G5N`.

## Component Tracking Verification
*   [ ] **Header.jsx**: Clicks on navigation items trigger `trackNavigationClick`.
*   [ ] **Footer.jsx**: Clicks on external social links trigger `trackExternalLink`.
*   [ ] **RegistrationForm.jsx**: Successful submissions trigger `trackFormSubmission`.
*   [ ] **BeritaListPage.jsx**: Searches trigger `trackSearch`.

## Supabase Dual-Tracking (If applicable)
*   [ ] Verify `analytics_events` table in Supabase receives rows when custom events are fired (handled via `analyticsTracker.js`).
*   [ ] Verify `analytics_page_views` table receives rows on route changes.