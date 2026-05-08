import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/customSupabaseClient';
import ActivityCard from '@/components/ActivityCard';
import { Loader2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/useTranslation';

const KegiatanSection = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const { t, currentLanguage, translateArray } = useTranslation();

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('kegiatan')
          .select('*')
          .neq('status', 'Completed')
          .order('start_date', { ascending: true })
          .limit(9);
        
        if (error) throw error;
        
        // Translate content if needed
        const processedData = await translateArray(data, ['title', 'description', 'location']);
        setActivities(processedData);
      } catch (error) {
        console.error('Error fetching activities:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchActivities();

    const subscription = supabase
      .channel('public:kegiatan')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'kegiatan' }, () => {
        fetchActivities();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [currentLanguage]);

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.12 } }
  };

  return (
    <section id="kegiatan" className="py-16 md:py-24 bg-gradient-to-b from-white to-blue-50 dark:from-[#1a1a1a] dark:to-[#111111] transition-colors duration-300">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-4">
            {t('sections.activities_title', 'Agenda Kegiatan')}
          </h2>
          <p className="text-gray-600 dark:text-gray-300 text-lg max-w-2xl mx-auto">
            {t('sections.activities_subtitle', 'Jadwal kegiatan dan agenda Pondok Pesantren Al-Hamid Cintamulya')}
          </p>
        </motion.div>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-blue-600 dark:text-blue-400" />
          </div>
        ) : activities.length === 0 ? (
          <div className="text-center py-10 text-gray-500 dark:text-gray-400">
            {t('sections.no_activities', 'Belum ada agenda kegiatan mendatang.')}
          </div>
        ) : (
          <>
            <motion.div
              variants={container}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              className="space-y-6"
            >
              {activities.map((activity) => (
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
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mt-12 text-center"
            >
              <Link to="/berita">
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white px-8">
                  {t('sections.all_activities', 'Lihat Semua Kegiatan')} <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </motion.div>
          </>
        )}
      </div>
    </section>
  );
};

export default KegiatanSection;