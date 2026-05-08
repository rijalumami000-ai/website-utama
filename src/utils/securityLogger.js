import { supabase } from '@/lib/customSupabaseClient';

export const logSecurityEvent = async ({ logType, formType, endpoint, errorMessage, ipAddress = 'unknown', status = 'failed' }) => {
  try {
    const userAgent = typeof window !== 'undefined' ? window.navigator.userAgent : 'unknown';
    await supabase.from('security_logs').insert([{
      log_type: logType,
      form_type: formType,
      endpoint: endpoint,
      error_message: errorMessage,
      ip_address: ipAddress,
      user_agent: userAgent,
      status: status
    }]);
  } catch (error) {
    console.error('Failed to log security event:', error);
  }
};

export const logValidationError = (formType, field, error) => {
  return logSecurityEvent({
    logType: 'VALIDATION_ERROR',
    formType,
    endpoint: window.location.pathname,
    errorMessage: `Validation failed on field ${field}: ${error}`
  });
};

export const logCSRFFailure = (endpoint, reason) => {
  return logSecurityEvent({
    logType: 'CSRF_FAILURE',
    formType: 'system',
    endpoint,
    errorMessage: `CSRF validation failed: ${reason}`
  });
};

export const logRateLimitViolation = (endpoint, ipAddress, limit) => {
  return logSecurityEvent({
    logType: 'RATE_LIMIT_VIOLATION',
    formType: 'system',
    endpoint,
    ipAddress,
    errorMessage: `Rate limit of ${limit} exceeded`
  });
};

export const getSecurityLogs = async (limit = 20, offset = 0) => {
  const { data, error, count } = await supabase
    .from('security_logs')
    .select('*', { count: 'exact' })
    .order('timestamp', { ascending: false })
    .range(offset, offset + limit - 1);
    
  if (error) throw error;
  return { logs: data, count };
};