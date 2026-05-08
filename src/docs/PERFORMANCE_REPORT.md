# Website Performance Report

## 1. Core Web Vitals (Target vs Current)
*   **LCP (Largest Contentful Paint)**: Target < 2.5s
*   **FID (First Input Delay)**: Target < 100ms
*   **CLS (Cumulative Layout Shift)**: Target < 0.1

## 2. Page Speed Metrics
### Desktop Performance
*   **Average Score**: 90+ (Target)
*   **Key Issues**: Unused CSS, large image payloads.

### Mobile Performance
*   **Average Score**: 85+ (Target)
*   **Key Issues**: Render-blocking resources, image sizing.

## 3. Slow Pages Identification
*   `/galeri`: Heavy image load.
*   `/video`: YouTube iframe initialization delay.
*   `/psb`: Form validation script overhead.

## 4. Optimization Recommendations
1.  **Implement WebP**: Convert all existing `.jpg`/`.png` to `.webp`.
2.  **Lazy Loading**: Ensure `loading="lazy"` is on all below-the-fold images.
3.  **Font Preloading**: Preload critical Google Fonts to prevent FOIT/FOUT.
4.  **Minification**: Ensure Vite build pipeline is effectively minifying JS/CSS.

## 5. Implementation Priority
*   **High**: Image optimization (Quick wins, high impact).
*   **Medium**: Deferring non-critical scripts.
*   **Low**: Advanced caching strategies.