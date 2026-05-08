import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Loader2, Newspaper, Search } from 'lucide-react';
import NewsCard from '@/components/NewsCard';
import { Helmet } from 'react-helmet';

const BeritaPage = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch Berita
        const { data: beritaData, error: beritaError } = await supabase
          .from('berita')
          .select('id, title, excerpt, published_at, image_url, category, status')
          .eq('status', 'Published');

        if (beritaError) throw beritaError;

        // Fetch Kegiatan
        const { data: kegiatanData, error: kegiatanError } = await supabase
          .from('kegiatan')
          .select('id, title, description, start_date, image_url, category, status')
          .neq('status', 'Draft');

        if (kegiatanError) throw kegiatanError;

        // Normalize Berita for NewsCard
        const normalizedBerita = (beritaData || []).map(b => ({
          id: b.id,
          title: b.title,
          excerpt: b.excerpt,
          date: b.published_at,
          image: b.image_url,
          category: b.category,
          type: 'berita',
          link: `/berita/${b.id}`
        }));

        // Normalize Kegiatan for NewsCard
        const normalizedKegiatan = (kegiatanData || []).map(k => ({
          id: k.id,
          title: k.title,
          excerpt: k.description, // Mapping description to excerpt
          date: k.start_date,
          image: k.image_url,
          category: k.category,
          type: 'kegiatan',
          link: `/kegiatan/${k.id}`
        }));

        const combined = [...normalizedBerita, ...normalizedKegiatan].sort((a, b) => 
          new Date(b.date) - new Date(a.date)
        );

        setItems(combined);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredItems = items.filter(item => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    const titleMatch = item.title?.toLowerCase().includes(query) || false;
    const excerptMatch = item.excerpt?.toLowerCase().includes(query) || false;
    const categoryMatch = item.category?.toLowerCase().includes(query) || false;
    return titleMatch || excerptMatch || categoryMatch;
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="animate-spin text-blue-600 w-10 h-10" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 pb-24">
      <Helmet><title>Semua Berita & Kegiatan - Al-Hamid</title></Helmet>
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-3">
          <Newspaper className="w-7 h-7 md:w-8 md:h-8 text-blue-600" />
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
            Berita & Kegiatan Terkini
          </h1>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="relative w-full md:w-[400px] lg:w-[500px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input 
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari berita atau kegiatan..."
            className="w-full pl-10 pr-4 py-2.5 h-[40px] md:h-[48px] rounded-[8px] border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm text-sm md:text-base text-gray-900 placeholder:text-gray-400"
          />
        </div>
        <div className="text-sm text-gray-500 font-medium">
          {filteredItems.length} item ditemukan
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="text-center py-20 bg-gray-50 rounded-xl border border-dashed border-gray-300">
          <p className="text-gray-500 text-base md:text-lg">Tidak ada berita atau kegiatan yang cocok dengan pencarian Anda.</p>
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
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4 lg:gap-6">
          {filteredItems.map((item) => (
            <NewsCard 
              key={`${item.type}-${item.id}`} 
              news={item} 
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default BeritaPage;