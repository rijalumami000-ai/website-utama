import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, X } from 'lucide-react';
import Breadcrumb from '@/components/Breadcrumb';

const FasilitasPage = () => {
  const [items, setItems] = useState([]);
  const [pageMetadata, setPageMetadata] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedFasilitas, setSelectedFasilitas] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      const { data: meta } = await supabase.from('page_metadata').select('*').eq('page_name', 'fasilitas').single();
      setPageMetadata(meta);
      const { data } = await supabase.from('fasilitas').select('*').eq('status', 'Active');
      setItems(data || []);
      setLoading(false);
    };
    fetch();
  }, []);

  if (loading) return <div className="min-h-screen flex justify-center items-center"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16">
      <div className="container mx-auto px-4">
        <Breadcrumb items={[{ label: 'Fasilitas', href: null }]} />
        
        {/* Dynamic Hero Section */}
        <div className="relative rounded-2xl overflow-hidden mb-12 h-64 md:h-80 shadow-xl group">
           <img 
             src={pageMetadata?.hero_image_url || "https://images.unsplash.com/photo-1583815367358-4a8898b220c3"} 
             alt="Fasilitas" 
             className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
           />
           <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-end p-8 md:p-12">
             <motion.h1 
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               className="text-3xl md:text-5xl font-bold text-white tracking-tight"
             >
               {pageMetadata?.title || "Fasilitas Pesantren"}
             </motion.h1>
           </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {items.map((item, idx) => (
              <motion.div key={item.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }}>
                <div 
                  onClick={() => setSelectedFasilitas(item)}
                  className="group block bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all overflow-hidden h-full flex flex-col cursor-pointer"
                >
                  <div className="h-48 overflow-hidden relative">
                    <img 
                      src={item.images?.[0] || 'https://images.unsplash.com/photo-1685356636888-100e3105a397'} 
                      alt={item.nama} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-colors" />
                  </div>
                  <div className="p-6 flex-grow">
                    <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">{item.nama}</h3>
                    <p className="text-gray-500 line-clamp-3 leading-relaxed">{item.deskripsi}</p>
                  </div>
                </div>
              </motion.div>
            ))}
        </div>

        <AnimatePresence>
          {selectedFasilitas && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm"
              onClick={() => setSelectedFasilitas(null)}
            >
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col"
                onClick={e => e.stopPropagation()}
              >
                <div className="relative h-64 md:h-80 flex-shrink-0 bg-gray-100">
                  <img 
                    src={selectedFasilitas.images?.[0] || 'https://images.unsplash.com/photo-1685356636888-100e3105a397'} 
                    alt={selectedFasilitas.nama}
                    className="w-full h-full object-cover"
                  />
                  <button 
                    onClick={() => setSelectedFasilitas(null)}
                    className="absolute top-4 right-4 bg-black/50 hover:bg-black/70 text-white rounded-full p-2 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-6 md:p-8 overflow-y-auto">
                  <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">{selectedFasilitas.nama}</h2>
                  <div className="prose max-w-none text-gray-600 whitespace-pre-wrap">
                    {selectedFasilitas.deskripsi || 'Deskripsi detail belum tersedia.'}
                  </div>
                  {selectedFasilitas.images && selectedFasilitas.images.length > 1 && (
                    <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
                      {selectedFasilitas.images.slice(1).map((img, i) => (
                        <div key={i} className="aspect-square rounded-lg overflow-hidden bg-gray-100">
                          <img src={img} alt={`Fasilitas ${i+2}`} className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default FasilitasPage;