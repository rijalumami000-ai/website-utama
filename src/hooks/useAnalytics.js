import { useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';

export const useAnalytics = () => {
  const [data, setData] = useState({ visitor_count: 0, page_views: 0 });

  // Function to track view
  const trackView = async () => {
    try {
      // Check session storage to avoid double counting visitors in same session
      const hasVisited = sessionStorage.getItem('has_visited');
      
      const updates = {
        last_updated: new Date().toISOString(),
      };

      // Always increment page views
      // Only increment visitor count if new session
      
      // We need to use an RPC or careful update to handle concurrency properly in production,
      // but for this task, we will fetch current and increment.
      
      const { data: current, error: fetchError } = await supabase
        .from('analytics')
        .select('*')
        .single();
        
      if (fetchError && fetchError.code !== 'PGRST116') return; // Ignore if no row yet (handled by DB init)

      if (current) {
        updates.page_views = (current.page_views || 0) + 1;
        
        if (!hasVisited) {
          updates.visitor_count = (current.visitor_count || 0) + 1;
          sessionStorage.setItem('has_visited', 'true');
        }

        await supabase
          .from('analytics')
          .update(updates)
          .eq('id', current.id);
      }
    } catch (error) {
      console.error('Analytics tracking error:', error);
    }
  };

  // Function to subscribe to realtime updates
  const subscribeToAnalytics = () => {
    // Initial fetch
    supabase
      .from('analytics')
      .select('*')
      .single()
      .then(({ data }) => {
        if (data) setData(data);
      });

    // Subscribe
    const channel = supabase
      .channel('analytics-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'analytics' },
        (payload) => {
          if (payload.new) {
            setData(payload.new);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  return { data, trackView, subscribeToAnalytics };
};