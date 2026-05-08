import { supabase } from '@/lib/customSupabaseClient';

const createAlertRecord = async (alert) => {
  const { error } = await supabase.from('seo_alerts').insert([alert]);
  if (error) console.error("Error creating alert:", error);
  return alert;
};

export const checkRankingDrops = async () => {
  // Mock logic: Compare current vs previous day
  const alert = {
    alert_type: 'ranking_drop',
    keyword: 'pesantren lampung',
    severity: 'high',
    message: 'Ranking dropped by >5 positions for keyword "pesantren lampung".'
  };
  return await createAlertRecord(alert);
};

export const checkTrafficDrops = async () => {
  const alert = {
    alert_type: 'traffic_drop',
    severity: 'high',
    message: 'Organic traffic dropped by >20% compared to previous period.'
  };
  return await createAlertRecord(alert);
};

export const checkNewKeywords = async () => {
  const alert = {
    alert_type: 'new_keyword',
    keyword: 'pendaftaran santri 2024',
    severity: 'low',
    message: 'New keyword entered top 100.'
  };
  return await createAlertRecord(alert);
};

export const checkKeywordsLost = async () => {
  const alert = {
    alert_type: 'keyword_lost',
    keyword: 'sekolah agama',
    severity: 'medium',
    message: 'Keyword dropped out of top 100.'
  };
  return await createAlertRecord(alert);
};

export const checkPageIndexing = async () => {
  const alert = {
    alert_type: 'page_deindexed',
    severity: 'high',
    message: 'Significant number of pages deindexed.'
  };
  return await createAlertRecord(alert);
};

export const runAllAlertChecks = async () => {
  await Promise.all([
    checkRankingDrops(),
    checkTrafficDrops(),
    checkNewKeywords(),
    checkKeywordsLost(),
    checkPageIndexing()
  ]);
};

export const getActiveAlerts = async () => {
  const { data, error } = await supabase
    .from('seo_alerts')
    .select('*')
    .is('resolved_at', null)
    .order('triggered_at', { ascending: false });
  if (error) throw error;
  return data;
};