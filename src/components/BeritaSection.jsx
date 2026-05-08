import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/customSupabaseClient';
import NewsCard from '@/components/NewsCard';
import { Loader2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/useTranslation';

const BeritaSection = () => {
  const [newsItems, setNewsItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { t, currentLanguage, translateArray } = useTranslation();

  useEffect(() => {
    const fetchNews = async () => {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('berita')
          .select('*')
          .eq('status', 'Published')
          .order('published_at', { ascending: false })
          .limit(9);
        
        if (error) throw error;
        
        // Translate content if needed
        const processedData = await translateArray(data, ['title', 'excerpt']);
        setNewsItems(processedData);
      } catch (error) {
        console.error('Error fetching news:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchNews();

    const subscription = supabase
      .channel('public:berita')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'berita' }, () => {
        fetchNews();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [currentLanguage]); // Refetch/retranslate when language changes

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.15 } }
  };

  return (
    <section id="berita" className="py-16 md:py-24 bg-gradient-to-b from-slate-50 to-white dark:from-[#111111] dark:to-[#1a1a1a] transition-colors duration-300">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-4">
            {t('sections.news_title', 'Berita & Artikel')}
          </h2>
          <p className="text-gray-600 dark:text-gray-300 text-lg max-w-2xl mx-auto">
            {t('sections.news_subtitle', 'Informasi terkini seputar kegiatan dan prestasi Pondok Pesantren Al-Hamid Cintamulya')}
          </p>
        </motion.div>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-blue-600 dark:text-blue-400" />
          </div>
        ) : newsItems.length === 0 ? (
          <div className="text-center py-10 text-gray-500 dark:text-gray-400">
            {t('sections.no_news', 'Belum ada berita yang dipublikasikan.')}
          </div>
        ) : (
          <>
            <motion.div
              variants={container}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8"
            >
              {newsItems.map((news) => (
                <NewsCard key={news.id} news={{
                  id: news.id,
                  title: news.title,
                  excerpt: news.excerpt,
                  date: news.published_at,
                  category: news.category,
                  image: news.image_url || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800&h=600&fit=crop'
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
                  {t('sections.all_news', 'Lihat Semua Berita')} <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </motion.div>
          </>
        )}
      </div>
    </section>
  );
};

export default BeritaSection;