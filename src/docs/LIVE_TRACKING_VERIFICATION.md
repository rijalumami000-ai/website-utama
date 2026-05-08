# Live Tracking Verification Guide

## Measurement ID
**G-1Y6FP02G5N**

## 1. Real-Time Dashboard Verification
1.  Open Google Analytics > Reports > Realtime.
2.  Open the website in an incognito window.
3.  Verify that your location/device appears in the Realtime overview within 30 seconds.

## 2. Page View Tracking
Navigate to the following pages and confirm they appear in the "Views by Page title and screen name" card:
*   [ ] Home (`/`)
*   [ ] Tentang (`/tentang`)
*   [ ] Galeri (`/galeri`)
*   [ ] Video (`/video`)
*   [ ] Kontak (`/kontak`)
*   [ ] Kotak Saran (`/kotak-saran`)

## 3. Event Tracking Verification
Trigger these actions and monitor the "Event count by Event name" card:
*   [ ] **Form Submissions**: Submit a test message in the Kotak Saran. Look for `form_submission`.
*   [ ] **Video Play**: Click play on a video in the Video page. Look for `video_play`.
*   [ ] **Gallery View**: Open a gallery image modal. Look for `gallery_view`.
*   [ ] **Navigation**: Click various menu items. Look for `navigation_click`.
*   [ ] **External Links**: Click a social media link (Facebook/Instagram). Look for `external_link_click`.