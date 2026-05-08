import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import ActivityCard from '@/components/ActivityCard';
import { Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

const RelatedKegiatan = ({ category, currentId }) => {
  const [relatedActivities, setRelatedActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRelated = async () => {
      if (!category) return;
      
      try {
        const { data, error } = await supabase
          .from('kegiatan')
          .select('*')
          .eq('category', category)
          .neq('id', currentId)
          .neq('status', 'Draft')
          .order('start_date', { ascending: false })
          .limit(3);
        
        if (error) throw error;
        setRelatedActivities(data || []);
      } catch (err) {
        console.error('Error fetching related activities:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchRelated();
  }, [category, currentId]);

  if (loading) return (
    <div className="flex justify-center py-8">
      <Loader2 className="animate-spin text-blue-600 w-8 h-8" />
    </div>
  );
  
  if (relatedActivities.length === 0) return null;

  return (
    <div className="mt-16 pt-10 border-t border-gray-200">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        <h3 className="text-2xl font-bold text-gray-900 mb-8">Kegiatan Terkait</h3>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {relatedActivities.map((activity) => (
            <ActivityCard key={activity.id} activity={{
              id: activity.id,
              title: activity.title,
              date: activity.start_date,
              time: activity.time,
              description: activity.description,
              location: activity.location,
              category: activity.category,
              dibuat_oleh: activity.dibuat_oleh
            }} />
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default RelatedKegiatan;