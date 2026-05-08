import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import NewsCard from '@/components/NewsCard';
import { Loader2, ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet';

const BeritaLengkapPage = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [filters, setFilters] = useState({
    month: 'all',
    year: 'all'
  });
  
  const ITEMS_PER_PAGE = 9;
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => (currentYear - i).toString());

  const fetchNews = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('berita')
        .select('*', { count: 'exact' })
        .eq('status', 'Published')
        .order('published_at', { ascending: false });

      if (filters.month !== 'all' && filters.year !== 'all') {
        const monthNum = parseInt(filters.month);
        const startDate = new Date(parseInt(filters.year), monthNum - 1, 1).toISOString();
        const endDate = new Date(parseInt(filters.year), monthNum, 0).toISOString();
        query = query.gte('published_at', startDate).lte('published_at', endDate);
      }
      
      if (filters.year !== 'all') {
        const startDate = `${filters.year}-01-01`;
        const endDate = `${filters.year}-12-31`;
        query = query.gte('published_at', startDate).lte('published_at', endDate);
      }

      const { data, count, error } = await query
        .range(page * ITEMS_PER_PAGE, (page + 1) * ITEMS_PER_PAGE - 1);

      if (error) throw error;
      
      setNews(data);
      setHasMore(count > (page + 1) * ITEMS_PER_PAGE);
    } catch (error) {
      console.error('Error fetching news:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
    window.scrollTo(0, 0);
  }, [page, filters]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPage(0);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 pt-24 pb-16">
      <Helmet>
        <title>Arsip Berita - Al-Hamid Cintamulya</title>
      </Helmet>
      
      <div className="container mx-auto px-4">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10 text-center"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Arsip Berita</h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
             Kumpulan berita, artikel, dan informasi terkini.
          </p>
        </motion.div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8 justify-center max-w-2xl mx-auto">
          <Select value={filters.month} onValueChange={(val) => handleFilterChange('month', val)}>
            <SelectTrigger className="w-full sm:w-[200px] bg-white">
              <SelectValue placeholder="Pilih Bulan" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Bulan</SelectItem>
              <SelectItem value="1">Januari</SelectItem>
              <SelectItem value="2">Februari</SelectItem>
              <SelectItem value="3">Maret</SelectItem>
              <SelectItem value="4">April</SelectItem>
              <SelectItem value="5">Mei</SelectItem>
              <SelectItem value="6">Juni</SelectItem>
              <SelectItem value="7">Juli</SelectItem>
              <SelectItem value="8">Agustus</SelectItem>
              <SelectItem value="9">September</SelectItem>
              <SelectItem value="10">Oktober</SelectItem>
              <SelectItem value="11">November</SelectItem>
              <SelectItem value="12">Desember</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filters.year} onValueChange={(val) => handleFilterChange('year', val)}>
            <SelectTrigger className="w-full sm:w-[200px] bg-white">
              <SelectValue placeholder="Pilih Tahun" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Tahun</SelectItem>
              {years.map(y => (
                <SelectItem key={y} value={y}>{y}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
          </div>
        ) : news.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl shadow-sm border border-gray-100">
            <p className="text-gray-500 text-lg">Tidak ada berita yang ditemukan.</p>
            <Button variant="link" onClick={() => setFilters({ month: 'all', year: 'all' })} className="mt-2 text-blue-600">
              Reset Filter
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {news.map((item) => (
              <NewsCard key={item.id} news={{
                id: item.id,
                title: item.title,
                excerpt: item.excerpt,
                date: item.published_at,
                category: item.category,
                image: item.image_url || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800&h=600&fit=crop'
              }} />
            ))}
          </div>
        )}

        {/* Pagination */}
        <div className="mt-12 flex justify-center gap-4">
          <Button 
            variant="outline" 
            onClick={() => setPage(p => Math.max(0, p - 1))}
            disabled={page === 0 || loading}
            className="flex items-center"
          >
            <ArrowLeft className="w-4 h-4 mr-2" /> Sebelumnya
          </Button>
          <span className="flex items-center px-4 font-medium text-gray-600">
            Halaman {page + 1}
          </span>
          <Button 
            variant="outline" 
            onClick={() => setPage(p => p + 1)}
            disabled={!hasMore || loading}
            className="flex items-center"
          >
            Selanjutnya <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default BeritaLengkapPage;