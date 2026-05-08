import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import NewsCard from '@/components/NewsCard';
import { Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

const RelatedBerita = ({ category, currentId }) => {
  const [relatedNews, setRelatedNews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRelated = async () => {
      if (!category) return;
      
      try {
        const { data, error } = await supabase
          .from('berita')
          .select('*')
          .eq('category', category)
          .neq('id', currentId)
          .eq('status', 'Published')
          .limit(3);
        
        if (error) throw error;
        setRelatedNews(data);
      } catch (err) {
        console.error('Error fetching related news:', err);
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
  
  if (relatedNews.length === 0) return null;

  return (
    <div className="mt-16 pt-10 border-t border-gray-200">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        <h3 className="text-2xl font-bold text-gray-900 mb-8">Berita Terkait</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {relatedNews.map((news) => (
            <NewsCard key={news.id} news={{
              id: news.id,
              title: news.title,
              excerpt: news.excerpt,
              date: news.published_at,
              category: news.category,
              image: news.image_url || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800&h=600&fit=crop'
            }} />
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default RelatedBerita;