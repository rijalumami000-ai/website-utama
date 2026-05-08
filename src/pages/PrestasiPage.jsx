import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { motion } from 'framer-motion';
import { Loader2, Trophy, Calendar, Search, X } from 'lucide-react';
import Breadcrumb from '@/components/Breadcrumb';
import { Input } from '@/components/ui/input';

const PrestasiPage = () => {
  const [items, setItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [pageMetadata, setPageMetadata] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data: meta, error: metaError } = await supabase
          .from('page_metadata')
          .select('*')
          .eq('page_name', 'prestasi')
          .maybeSingle();
        
        if (!metaError) setPageMetadata(meta || {});

        const { data, error: itemsError } = await supabase
          .from('prestasi')
          .select('*')
          .order('tanggal', { ascending: false });
          
        if (!itemsError) {
          setItems(data || []);
          setFilteredItems(data || []);
        }
      } catch (err) {
        console.error('Unexpected error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredItems(items);
      return;
    }
    const query = searchQuery.toLowerCase();
    const filtered = items.filter(item => 
      (item.judul && item.judul.toLowerCase().includes(query)) ||
      (item.deskripsi && item.deskripsi.toLowerCase().includes(query)) ||
      (item.kategori && item.kategori.toLowerCase().includes(query))
    );
    setFilteredItems(filtered);
  }, [searchQuery, items]);

  if (loading) return <div className="min-h-screen flex justify-center items-center"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16">
      <div className="container mx-auto px-4">
        <Breadcrumb items={[{ label: 'Prestasi', href: null }]} />
        
        {/* Dynamic Hero Section */}
        <div className="relative rounded-2xl overflow-hidden mb-8 h-64 md:h-80 shadow-xl group">
           <img 
             src={pageMetadata?.hero_image_url || "https://images.unsplash.com/photo-1546519638-68e109498ee3?q=80&w=2070&auto=format&fit=crop"} 
             alt="Prestasi" 
             className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
           />
           <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-end p-8 md:p-12">
             <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
             >
                <div className="flex items-center gap-3 mb-2 text-yellow-400">
                    <Trophy className="w-8 h-8" />
                    <span className="text-lg font-semibold uppercase tracking-wider">Hall of Fame</span>
                </div>
                <h1 className="text-3xl md:text-5xl font-bold text-white tracking-tight">
                {pageMetadata?.title || "Prestasi Santri & Sekolah"}
                </h1>
             </motion.div>
           </div>
        </div>

        {/* Search Bar */}
        <div className="mb-10 max-w-lg mx-auto md:mx-0 relative">
          <div className="relative flex items-center">
            <Search className="absolute left-4 w-5 h-5 text-gray-400" />
            <Input 
              type="text"
              placeholder="Cari prestasi (judul, deskripsi, kategori)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 pr-10 py-6 w-full rounded-full shadow-sm border-gray-200 focus:border-blue-500 focus:ring-blue-500 transition-shadow text-base text-gray-900 bg-white"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-4 text-gray-400 hover:text-gray-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {filteredItems.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredItems.map((item, idx) => (
                <motion.div 
                    key={item.id} 
                    initial={{ opacity: 0, y: 20 }} 
                    animate={{ opacity: 1, y: 0 }} 
                    transition={{ delay: idx * 0.1 }}
                    className="bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all overflow-hidden flex flex-col h-full border border-gray-100"
                >
                    <div className="h-56 overflow-hidden relative bg-gray-100">
                        {item.gambar ? (
                            <img 
                                src={item.gambar} 
                                alt={item.judul} 
                                className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-300 bg-slate-50">
                                <Trophy className="w-16 h-16" />
                            </div>
                        )}
                        <div className="absolute top-4 left-4">
                            <span className="px-3 py-1 bg-white/90 backdrop-blur text-blue-800 text-xs font-bold rounded-full shadow-sm uppercase tracking-wide">
                                {item.kategori || 'Umum'}
                            </span>
                        </div>
                    </div>
                    <div className="p-6 flex-grow flex flex-col">
                        <div className="flex items-center text-gray-500 text-sm mb-3">
                            <Calendar className="w-4 h-4 mr-2" />
                            {item.tanggal ? new Date(item.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Tanggal tidak tersedia'}
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-3 leading-snug">{item.judul}</h3>
                        <p className="text-gray-600 leading-relaxed text-sm flex-grow">
                            {item.deskripsi}
                        </p>
                    </div>
                </motion.div>
                ))}
            </div>
        ) : (
            <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gray-50 mb-4">
                    <Search className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900">Tidak ada prestasi yang cocok</h3>
                <p className="text-gray-500 mt-1">Coba gunakan kata kunci pencarian yang lain.</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default PrestasiPage;