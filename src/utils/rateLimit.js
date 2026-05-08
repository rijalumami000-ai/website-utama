export const checkRateLimit = (key, limit, windowMs) => {
  const now = Date.now();
  const storageKey = `rateLimit_${key}`;
  
  let record = { count: 0, resetTime: now + windowMs };
  try {
    const stored = localStorage.getItem(storageKey);
    if (stored) {
      record = JSON.parse(stored);
    }
  } catch (e) {
    // default record
  }

  if (now > record.resetTime) {
    record = { count: 0, resetTime: now + windowMs };
  }

  if (record.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      resetTime: record.resetTime
    };
  }

  record.count += 1;
  localStorage.setItem(storageKey, JSON.stringify(record));

  return {
    allowed: true,
    remaining: limit - record.count,
    resetTime: record.resetTime
  };
};