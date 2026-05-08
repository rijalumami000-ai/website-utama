# Security Documentation

This document outlines the security features implemented in the Al-Hamid frontend application.

## 1. Input Validation Rules
Input validation is enforced both client-side and server-side to prevent malicious data entry.
- **Email:** Validated against RFC 5322 regex.
- **Phone:** Must be between 10-15 digits, optionally prefixed with `+` or `0`. Spaces and hyphens are stripped before evaluation.
- **Text:** Length bound checks applied strictly (`validateText` utility).
- **YouTube ID:** Validated against `^[a-zA-Z0-9_-]{11}$`.

## 2. Cross-Site Request Forgery (CSRF) Protection
All critical public forms (e.g., Kotak Saran) implement client-side CSRF validation:
- **Generation:** Unique tokens generated using `crypto-js` and stored securely in `localStorage` with a 24-hour expiration.
- **Validation:** Form submissions require the token. Tokens are rotated upon successful submission to prevent replay attacks.

## 3. Rate Limiting
Implemented on both Client and Server (via Edge Functions) to mitigate spam and DoS attacks.
- **Kotak Saran:** Limit 5 submissions per hour per user/IP.
- **General Forms:** Tracked via `localStorage` with countdown timers displayed to users when limits are exceeded.

## 4. HTTPS Setup Instructions
Ensure the application is served over HTTPS to protect data in transit. 
- Supabase automatically provides SSL certificates for Edge Functions and hosted databases.
- If using custom domains, enforce forced HTTPS redirection via your hosting provider (Vercel, Netlify, Cloudflare).

## 5. Security Headers
The utility `src/utils/securityHeaders.js` defines strict headers:
- `Strict-Transport-Security`: Enforces HTTPS.
- `X-Content-Type-Options: nosniff`: Prevents MIME-sniffing.
- `X-Frame-Options: DENY`: Prevents Clickjacking.
- `X-XSS-Protection`: Legacy protection flag.
- `Content-Security-Policy`: Strictly defines permitted resource origins.

## 6. Sanitization Procedures
- **HTML Sanitization:** Uses `DOMPurify` to safely strip `<script>` tags and malicious attributes.
- **Text Sanitization:** Uses custom `sanitizeInput` to encode potentially dangerous characters (`<`, `>`, `&`, `'`, `"`).

## 7. Security Monitoring
Security events are logged into the `security_logs` table via `src/utils/securityLogger.js`:
- Validation errors.
- CSRF validation failures.
- Rate limit violations.
Logs can be viewed via the protected `/admin/security-logs` dashboard.

## 8. Developer Guide: Adding Security to New Forms
1. Use `sanitizeInput` and `validateText` for field changes.
2. Initialize `generateCSRFToken()` on mount.
3. Validate token with `validateCSRFToken(token)` before submission.
4. Integrate `checkRateLimit(key, limit, window)` and handle negative responses.
5. Log violations using `logSecurityEvent` wrappers.