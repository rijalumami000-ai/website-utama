# Website Optimization Guide

## 1. Content Optimization
*   **Keywords**: Naturally integrate targeted keywords (Pondok Pesantren Lampung, Pesantren Al-Hamid, etc.).
*   **Headings**: Strictly follow H1 -> H2 -> H3 hierarchy. Only one H1 per page.
*   **Alt Text**: Ensure every informative image has descriptive alt text for SEO and accessibility.

## 2. User Experience (UX)
*   **Navigation**: Keep the main menu clean. Use the bottom navigation effectively on mobile.
*   **Contrast**: Maintain WCAG AA standards for text contrast against backgrounds.
*   **Feedback**: Always provide toast notifications or visual cues for user actions (form submit, error, success).

## 3. Conversion Optimization
*   **Clear CTAs**: Make "Daftar Sekarang" buttons prominent (e.g., contrasting colors like `bg-blue-600 text-white`).
*   **Simplified Forms**: Break long registration forms into multi-step processes (already implemented, maintain this).

## 4. Performance Optimization
*   **Asset Delivery**: Serve static assets from a CDN if possible.
*   **Code Splitting**: Vite handles this automatically, but ensure dynamic imports are used for heavy components (like rich text editors or large charts).

## 5. SEO Best Practices
*   **Meta Tags**: Ensure `react-helmet` is used on every page with unique titles and descriptions.
*   **Semantic HTML**: Use `<article>`, `<section>`, `<nav>`, `<main>` instead of just `<div>`.