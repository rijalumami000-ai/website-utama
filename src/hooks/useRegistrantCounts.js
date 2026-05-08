import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/customSupabaseClient';

export const useRegistrantCounts = () => {
  const [onlineCount, setOnlineCount] = useState(0);
  const [offlineCount, setOfflineCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchCounts = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch Online Count
      const { count: countOnline, error: errOnline } = await supabase
        .from('registrations')
        .select('*', { count: 'exact', head: true })
        .eq('tipe_pendaftaran', 'Online')
        .is('is_deleted', false);
      if (!errOnline) setOnlineCount(countOnline || 0);

      // Fetch Offline Count
      const { count: countOffline, error: errOffline } = await supabase
        .from('registrations')
        .select('*', { count: 'exact', head: true })
        .eq('tipe_pendaftaran', 'Offline')
        .is('is_deleted', false);
      if (!errOffline) setOfflineCount(countOffline || 0);

    } catch (err) {
      console.error('Error fetching registrant counts:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCounts();
    // Subscribe to realtime changes
    const channel = supabase.channel('registrations_counts')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'registrations' }, () => {
        fetchCounts();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [fetchCounts]);

  return { onlineCount, offlineCount, loading, refetch: fetchCounts };
};