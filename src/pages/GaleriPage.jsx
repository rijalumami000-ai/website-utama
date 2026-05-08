import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { motion } from 'framer-motion';
import { Loader2, Image as ImageIcon } from 'lucide-react';
import Breadcrumb from '@/components/Breadcrumb';
import { Link } from 'react-router-dom';
import { trackGalleryView, trackFilterApplied } from '@/utils/analyticsTracker';

const GaleriPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const { data: catData, error: catErr } = await supabase
        .from('galeri_kategori')
        .select('*')
        .order('created_at', { ascending: false });

      if (catErr) {
        console.error(catErr);
        setLoading(false);
        return;
      }

      const { data: photoData, error: photoErr } = await supabase
        .from('galeri_foto')
        .select('kategori_id');

      if (!photoErr && photoData) {
        const counts = photoData.reduce((acc, curr) => {
          acc[curr.kategori_id] = (acc[curr.kategori_id] || 0) + 1;
          return acc;
        }, {});
        
        const merged = catData.map(c => ({
          ...c,
          count: counts[c.id] || 0
        }));
        setCategories(merged);
      } else {
        setCategories(catData || []);
      }
      setLoading(false);
      trackFilterApplied('All Categories'); // Track initial render load
    };
    fetch();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16">
      <div className="container mx-auto px-4">
        <Breadcrumb items={[{ label: 'Galeri Kategori', href: null }]} />
        
        <div className="mb-10 text-center max-w-2xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Galeri Dokumentasi</h1>
          <p className="text-gray-600">Jelajahi berbagai momen dan kegiatan di Pondok Pesantren Al-Hamid Cintamulya.</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="animate-spin w-10 h-10 text-blue-600" /></div>
        ) : categories.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
             <ImageIcon className="w-16 h-16 mx-auto text-gray-300 mb-4" />
             <p className="text-gray-500">Belum ada kategori galeri.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {categories.map((cat, idx) => (
              <motion.div key={cat.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }}>
                <Link 
                  to={`/tentang/galeri/${cat.id}`} 
                  onClick={() => trackGalleryView(cat.nama)}
                  className="block group"
                >
                  <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-xl transition-all duration-300">
                    <div className="aspect-[4/3] overflow-hidden relative bg-gray-100">
                      {cat.thumbnail ? (
                        <img src={cat.thumbnail} alt={cat.nama} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400 group-hover:scale-105 transition-transform duration-500">
                          <ImageIcon className="w-12 h-12" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-80 group-hover:opacity-100 transition-opacity"></div>
                      <div className="absolute bottom-0 left-0 right-0 p-4">
                        <h3 className="text-white font-bold text-lg leading-tight mb-1">{cat.nama}</h3>
                        <span className="text-white/80 text-xs font-medium px-2 py-1 bg-white/20 rounded-full backdrop-blur-sm inline-block">{cat.count} Foto</span>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default GaleriPage;