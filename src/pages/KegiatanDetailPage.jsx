import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/customSupabaseClient';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Clock, MapPin, Tag, User, AlertCircle, ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Breadcrumb from '@/components/Breadcrumb';
import RelatedKegiatan from '@/components/RelatedKegiatan';
import LightboxModal from '@/components/LightboxModal';
import { Helmet } from 'react-helmet';
import { trackEvent } from '@/utils/analyticsTracker';

const KegiatanDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [kegiatan, setKegiatan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [images, setImages] = useState([]);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  useEffect(() => {
    const fetchKegiatan = async () => {
      setLoading(true);
      setError(null);
      try {
        const { data, error } = await supabase.from('kegiatan').select('*').eq('id', id).maybeSingle();
        if (error) throw error;
        if (!data) throw new Error("Kegiatan tidak ditemukan");

        setKegiatan(data);
        trackEvent('activity_view', 'Content', data.title);
        
        const imgs = [data.image_url, data.gambar_url_1, data.gambar_url_2, data.gambar_url_3, data.gambar_url_4].filter(Boolean);
        setImages(imgs.length > 0 ? imgs : []);
        setActiveImageIndex(0);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchKegiatan();
    window.scrollTo(0, 0);
  }, [id]);

  const nextImage = (e) => { e?.stopPropagation(); setActiveImageIndex((prev) => (prev + 1) % images.length); };
  const prevImage = (e) => { e?.stopPropagation(); setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length); };

  if (loading) return <div className="flex justify-center py-20 h-screen items-center text-blue-600">Loading...</div>;
  if (error || !kegiatan) return <div className="text-center py-20 h-screen flex flex-col items-center justify-center">Kegiatan Tidak Ditemukan</div>;

  const breadcrumbItems = [{ label: 'Kegiatan', href: '/#kegiatan' }, { label: kegiatan.title, href: null }];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 pt-24 pb-16">
      <Helmet>
        <title>{kegiatan.title} - Al-Hamid Cintamulya</title>
      </Helmet>
      {isLightboxOpen && images.length > 0 && <LightboxModal images={images} initialIndex={activeImageIndex} onClose={() => setIsLightboxOpen(false)} />}
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="mb-4">
          <Button variant="ghost" onClick={() => navigate(-1)} className="pl-0 text-gray-600 hover:text-blue-600 hover:bg-transparent">
            <ChevronLeft className="mr-2 h-4 w-4" /> Kembali
          </Button>
        </div>
        <Breadcrumb items={breadcrumbItems} />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="lg:col-span-2 space-y-8">
            <article className="bg-white rounded-2xl shadow-xl overflow-hidden p-6 md:p-8">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight mb-6">{kegiatan.title}</h1>
              {images.length > 0 && (
                <div className="mb-8">
                  <div className="relative aspect-video bg-gray-100 rounded-xl overflow-hidden shadow-sm mb-4 group cursor-pointer" onClick={() => setIsLightboxOpen(true)}>
                    <AnimatePresence mode='wait'>
                      <motion.img key={activeImageIndex} src={images[activeImageIndex]} alt={`Gallery ${activeImageIndex}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" />
                    </AnimatePresence>
                  </div>
                </div>
              )}
              <div className="prose prose-blue max-w-none text-gray-700 leading-relaxed whitespace-pre-line">{kegiatan.description}</div>
            </article>
            <RelatedKegiatan category={kegiatan.category} currentId={kegiatan.id} />
          </motion.div>
          <motion.aside initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-blue-100 sticky top-24">
              <h3 className="text-xl font-bold text-gray-900 mb-6 pb-4 border-b border-gray-100">Informasi Kegiatan</h3>
              <p className="text-sm text-gray-500 font-medium">Tanggal Mulai: <span className="font-bold text-gray-900">{new Date(kegiatan.start_date).toLocaleDateString('id-ID')}</span></p>
            </div>
          </motion.aside>
        </div>
      </div>
    </div>
  );
};

export default KegiatanDetailPage;