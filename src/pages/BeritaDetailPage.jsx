import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/customSupabaseClient';
import { motion } from 'framer-motion';
import { ArrowLeft, Loader2, Calendar } from 'lucide-react';
import { Helmet } from 'react-helmet';
import { trackEvent } from '@/utils/analyticsTracker';
import ShareBerita from '@/components/ShareBerita';
import { useTranslation } from '@/hooks/useTranslation';

const BeritaDetailPage = () => {
  const { kategori_id, berita_id } = useParams();
  const navigate = useNavigate();
  const [berita, setBerita] = useState(null);
  const [translatedBerita, setTranslatedBerita] = useState(null);
  const [loading, setLoading] = useState(true);
  const { t, currentLanguage, translateObject } = useTranslation();

  useEffect(() => {
    const fetchBerita = async () => {
      setLoading(true);
      const { data, error } = await supabase.from('berita').select('*').eq('id', berita_id || kategori_id).single();
      if (!error) {
        setBerita(data);
        trackEvent('article_view', 'Content', data.title);
        
        // Translate immediately after fetch based on current language
        const translated = await translateObject(data, ['title', 'content']);
        setTranslatedBerita(translated);
      }
      setLoading(false);
      window.scrollTo(0, 0);
    };
    fetchBerita();
  }, [berita_id, kategori_id]);

  useEffect(() => {
    // Retranslate if language changes without refetching from db
    const retranslate = async () => {
      if (berita && currentLanguage !== 'id') {
        setLoading(true);
        const translated = await translateObject(berita, ['title', 'content']);
        setTranslatedBerita(translated);
        setLoading(false);
      } else if (berita && currentLanguage === 'id') {
        setTranslatedBerita(berita);
      }
    };
    retranslate();
  }, [currentLanguage, berita]);

  if (loading || !translatedBerita) return <div className="flex justify-center items-center h-screen"><Loader2 className="w-10 h-10 animate-spin text-blue-600" /></div>;
  if (!berita) return <div className="text-center pt-32">Berita tidak ditemukan</div>;

  return (
    <div className="min-h-screen bg-white dark:bg-[#1a1a1a] transition-colors duration-300 font-poppins pb-24">
      <Helmet><title>{translatedBerita.title}</title></Helmet>
      
      {/* Sticky AppBar */}
      <div className="sticky top-16 md:top-20 z-40 bg-white/90 dark:bg-[#1a1a1a]/90 backdrop-blur-md border-b border-slate-100 dark:border-gray-800 shadow-sm px-4 py-3 flex items-center">
        <button onClick={() => navigate(-1)} className="mr-4 text-slate-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <span className="text-sm font-medium text-slate-500 dark:text-gray-400 truncate">{t('common.back', 'Kembali')}</span>
      </div>

      <motion.article initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-3xl mx-auto">
        {translatedBerita.image_url && (
          <div className="w-full aspect-video md:aspect-[21/9] bg-slate-100 dark:bg-gray-800">
            <img src={translatedBerita.image_url} alt={translatedBerita.title} className="w-full h-full object-cover" />
          </div>
        )}

        <div className="px-4 py-6 md:py-10">
          <h1 className="text-2xl md:text-4xl font-bold text-slate-900 dark:text-white leading-tight mb-4">
            {translatedBerita.title}
          </h1>
          
          <div className="flex items-center text-sm text-slate-500 dark:text-gray-400 gap-3 mb-4">
            <span className="font-semibold text-blue-600 dark:text-blue-400">{translatedBerita.dibuat_oleh || 'Admin'}</span>
            <span>•</span>
            <span className="flex items-center"><Calendar className="w-4 h-4 mr-1"/> {new Date(translatedBerita.published_at || translatedBerita.created_at).toLocaleDateString(currentLanguage === 'id' ? 'id-ID' : currentLanguage === 'ar' ? 'ar-SA' : 'en-US')}</span>
          </div>

          <ShareBerita 
            beritaTitle={translatedBerita.title} 
            beritaUrl={window.location.href}
            beritaDescription={translatedBerita.excerpt || ''}
          />
          
          <div className="prose prose-lg prose-blue dark:prose-invert max-w-none text-slate-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
            {translatedBerita.content}
          </div>
        </div>
      </motion.article>
    </div>
  );
};

export default BeritaDetailPage;