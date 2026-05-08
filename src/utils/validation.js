import DOMPurify from 'dompurify';

export const validateEmail = (email) => {
  const re = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
  return re.test(String(email).toLowerCase());
};

export const validatePhone = (phone) => {
  if (!phone) return true; // optional handling should be done outside if required
  const re = /^[+0]?[0-9]{10,15}$/;
  return re.test(String(phone).replace(/[\s()-]/g, ''));
};

export const validateURL = (url) => {
  try {
    new URL(url);
    return true;
  } catch (_) {
    return false;
  }
};

export const validateText = (text, minLength = 0, maxLength = Infinity) => {
  if (!text) return minLength === 0;
  return text.length >= minLength && text.length <= maxLength;
};

export const validateYouTubeID = (id) => {
  const re = /^[a-zA-Z0-9_-]{11}$/;
  return re.test(String(id));
};

export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  return input.replace(/[<>&'"]/g, (char) => {
    switch (char) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case "'": return '&#39;';
      case '"': return '&quot;';
      default: return char;
    }
  });
};

export const sanitizeHTML = (html) => {
  if (typeof window === 'undefined') return html; // fallback for non-browser config
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br'],
    ALLOWED_ATTR: ['href']
  });
};