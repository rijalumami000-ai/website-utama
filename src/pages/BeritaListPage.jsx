import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/customSupabaseClient';
import { Loader2, ArrowLeft, Calendar, Search } from 'lucide-react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet';
import { useSearchTracking } from '@/hooks/useAnalyticsEvents';

const BeritaListPage = () => {
  const { kategori_id } = useParams();
  const navigate = useNavigate();
  const [berita, setBerita] = useState([]);
  const [kategori, setKategori] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const searchTimeoutRef = useRef(null);
  const trackSearch = useSearchTracking();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const [catRes, beritaRes] = await Promise.all([
        supabase.from('berita_kategori').select('*').eq('id', kategori_id).single(),
        supabase.from('berita').select('*').eq('kategori_id', kategori_id).order('created_at', { ascending: false })
      ]);
      if (!catRes.error) setKategori(catRes.data);
      if (!beritaRes.error) setBerita(beritaRes.data);
      setLoading(false);
    };
    fetchData();
  }, [kategori_id]);

  const formatRelativeTime = (dateStr) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000);
    if (diff < 60) return `${diff} detik yang lalu`;
    if (diff < 3600) return `${Math.floor(diff/60)} menit yang lalu`;
    if (diff < 86400) return `${Math.floor(diff/3600)} jam yang lalu`;
    return `${Math.floor(diff/86400)} hari yang lalu`;
  };

  const filteredBerita = berita.filter(item => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    const titleMatch = item.title?.toLowerCase().includes(query) || false;
    const excerptMatch = item.excerpt?.toLowerCase().includes(query) || false;
    const categoryMatch = item.category?.toLowerCase().includes(query) || kategori?.nama_kategori?.toLowerCase().includes(query) || false;
    return titleMatch || excerptMatch || categoryMatch;
  });

  const handleSearchChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    
    // Debounce search tracking
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    if (query.trim() !== '') {
      searchTimeoutRef.current = setTimeout(() => {
        trackSearch(query, filteredBerita.length);
      }, 1000);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-poppins pb-24">
      <Helmet><title>{kategori?.nama_kategori || 'Daftar Berita'} - Al-Hamid</title></Helmet>
      
      {/* Sticky AppBar */}
      <div className="sticky top-16 md:top-20 z-40 bg-white border-b border-slate-200 shadow-sm px-4 py-3 flex items-center">
        <button onClick={() => navigate('/berita')} className="mr-3 md:mr-4 text-slate-600 hover:text-blue-600 transition-colors">
          <ArrowLeft className="w-5 h-5 md:w-6 md:h-6" />
        </button>
        <h1 className="text-base md:text-lg font-bold text-slate-900 truncate flex-1">
          {loading ? 'Memuat...' : kategori?.nama_kategori}
        </h1>
      </div>

      <div className="container mx-auto px-4 py-6 max-w-7xl">
        
        {/* Search Bar */}
        <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="relative w-full md:w-[400px] lg:w-[500px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input 
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Cari berita..."
              className="w-full pl-10 pr-4 py-2.5 h-[40px] md:h-[48px] rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm text-sm md:text-base text-slate-900 placeholder:text-slate-400"
            />
          </div>
          {!loading && (
            <div className="text-sm text-slate-500 font-medium">
              {filteredBerita.length} berita ditemukan
            </div>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>
        ) : filteredBerita.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl shadow-sm border border-slate-200">
            <p className="text-slate-500 text-sm md:text-base">Tidak ada berita yang cocok dengan pencarian Anda.</p>
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="mt-4 text-blue-600 font-medium hover:underline text-sm md:text-base"
              >
                Hapus pencarian
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4">
            {filteredBerita.map((item, i) => (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05, duration: 0.3 }}
                key={item.id}
                className="h-full"
              >
                <Link to={`/berita/${kategori_id}/${item.id}`} className="block h-full">
                  <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow border border-slate-100 flex flex-col h-full overflow-hidden group">
                    <div className="relative aspect-video overflow-hidden bg-slate-100">
                      {item.image_url ? (
                        <img 
                          src={item.image_url} 
                          alt={item.title} 
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-300">
                          <Calendar className="w-8 h-8" />
                        </div>
                      )}
                    </div>
                    
                    <div className="p-3 md:p-4 flex flex-col flex-grow">
                      <h3 className="font-bold text-sm md:text-base text-slate-900 line-clamp-2 leading-tight mb-2 group-hover:text-blue-600 transition-colors">
                        {item.title}
                      </h3>
                      
                      <p className="text-xs md:text-sm text-slate-600 line-clamp-2 mb-3 flex-grow">
                        {item.excerpt || 'Baca selengkapnya untuk detail berita ini.'}
                      </p>
                      
                      <div className="flex items-center text-[10px] md:text-xs text-slate-500 gap-1.5 mt-auto pt-2 border-t border-slate-50">
                        <span className="font-medium text-blue-600 truncate max-w-[80px] md:max-w-[100px]">
                          {item.dibuat_oleh || 'Admin'}
                        </span>
                        <span>•</span>
                        <span className="truncate">{formatRelativeTime(item.published_at || item.created_at)}</span>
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

export default BeritaListPage;