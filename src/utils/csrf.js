import CryptoJS from 'crypto-js';

const CSRF_KEY_PREFIX = 'csrf_token_';
const TOKEN_EXPIRY_MS = 24 * 60 * 60 * 1000; // 24 hours

export const generateCSRFToken = () => {
  const token = CryptoJS.lib.WordArray.random(32).toString(CryptoJS.enc.Hex);
  const timestamp = Date.now();
  const key = `${CSRF_KEY_PREFIX}${timestamp}`;
  
  localStorage.setItem(key, JSON.stringify({ token, expires: timestamp + TOKEN_EXPIRY_MS }));
  return { token, key };
};

export const validateCSRFToken = (token) => {
  if (!token) return false;
  
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key.startsWith(CSRF_KEY_PREFIX)) {
      try {
        const data = JSON.parse(localStorage.getItem(key));
        if (data.token === token && Date.now() < data.expires) {
          return true;
        }
      } catch (e) {
        continue;
      }
    }
  }
  return false;
};

export const rotateCSRFToken = (oldToken) => {
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key.startsWith(CSRF_KEY_PREFIX)) {
      try {
        const data = JSON.parse(localStorage.getItem(key));
        if (data.token === oldToken) {
          localStorage.removeItem(key);
        }
      } catch (e) {
        continue;
      }
    }
  }
  return generateCSRFToken();
};