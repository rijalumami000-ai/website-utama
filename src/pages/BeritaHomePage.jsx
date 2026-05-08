import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet';

const BeritaHomePage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      setLoading(true);
      const { data, error } = await supabase.from('berita_kategori').select('*').order('urutan', { ascending: true }).order('created_at', { ascending: false });
      if (!error) setCategories(data);
      setLoading(false);
    };
    fetchCategories();
  }, []);

  if (loading) {
    return <div className="flex justify-center items-center h-screen"><Loader2 className="w-10 h-10 animate-spin text-blue-600" /></div>;
  }

  return (
    <div className="container mx-auto px-4 py-6 md:py-8 pb-24 font-poppins">
      <Helmet><title>Kategori Berita - Al-Hamid</title></Helmet>
      <h1 className="text-xl md:text-3xl font-bold text-slate-900 mb-6 md:mb-8 text-center">Jelajahi Berita & Informasi</h1>
      <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
        {categories.map((cat, i) => (
          <Link key={cat.id} to={`/berita/${cat.id}`}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, duration: 0.4 }}
              whileHover={{ scale: 1.02 }}
              className="relative aspect-square md:aspect-video md:h-64 rounded-lg overflow-hidden shadow-md group cursor-pointer"
            >
              <div 
                className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                style={{ backgroundImage: `url(${cat.foto_thumbnail || 'https://placehold.co/600x400'})` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
              <div className="absolute bottom-0 left-0 p-3 md:p-6 w-full">
                <h2 className="text-sm md:text-2xl font-bold text-white mb-1 md:mb-2 line-clamp-2 md:line-clamp-1 leading-tight">{cat.nama_kategori}</h2>
                <p className="text-white/80 text-[10px] md:text-sm line-clamp-2">{cat.deskripsi}</p>
              </div>
            </motion.div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default BeritaHomePage;