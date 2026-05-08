import { supabase } from '@/lib/customSupabaseClient';

export const getOrganicTraffic = async (startDate, endDate) => {
  let query = supabase.from('seo_organic_traffic').select('*').order('date', { ascending: true });
  if (startDate && endDate) query = query.gte('date', startDate).lte('date', endDate);
  const { data, error } = await query;
  if (error) throw error;
  return data;
};

export const getKeywordRankings = async (startDate, endDate, filters = {}) => {
  let query = supabase.from('seo_keyword_rankings').select('*').order('date', { ascending: false });
  if (startDate && endDate) query = query.gte('date', startDate).lte('date', endDate);
  const { data, error } = await query;
  if (error) throw error;
  return data;
};

export const getPagePerformance = async (startDate, endDate, filters = {}) => {
  let query = supabase.from('seo_page_performance').select('*').order('clicks', { ascending: false });
  if (startDate && endDate) query = query.gte('date', startDate).lte('date', endDate);
  const { data, error } = await query;
  if (error) throw error;
  return data;
};

export const getIndexedPages = async (startDate, endDate) => {
  let query = supabase.from('seo_indexed_pages').select('*').order('date', { ascending: true });
  if (startDate && endDate) query = query.gte('date', startDate).lte('date', endDate);
  const { data, error } = await query;
  if (error) throw error;
  return data;
};

export const getTrafficSources = async (startDate, endDate) => {
  let query = supabase.from('seo_traffic_sources').select('*').order('date', { ascending: false });
  if (startDate && endDate) query = query.gte('date', startDate).lte('date', endDate);
  const { data, error } = await query;
  if (error) throw error;
  return data;
};

export const getDeviceBreakdown = async (startDate, endDate) => {
  let query = supabase.from('seo_device_breakdown').select('*').order('date', { ascending: false });
  if (startDate && endDate) query = query.gte('date', startDate).lte('date', endDate);
  const { data, error } = await query;
  if (error) throw error;
  return data;
};

export const getTopKeywords = async (limit = 10, startDate, endDate) => {
  let query = supabase.from('seo_keyword_rankings').select('*').order('clicks', { ascending: false }).limit(limit);
  if (startDate && endDate) query = query.gte('date', startDate).lte('date', endDate);
  const { data, error } = await query;
  if (error) throw error;
  return data;
};

export const getTopPages = async (limit = 10, startDate, endDate) => {
  let query = supabase.from('seo_page_performance').select('*').order('clicks', { ascending: false }).limit(limit);
  if (startDate && endDate) query = query.gte('date', startDate).lte('date', endDate);
  const { data, error } = await query;
  if (error) throw error;
  return data;
};