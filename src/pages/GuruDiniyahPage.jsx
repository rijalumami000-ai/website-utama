import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { motion } from 'framer-motion';
import { Loader2, User, Book, MapPin, Search } from 'lucide-react';
import Breadcrumb from '@/components/Breadcrumb';
import { Input } from '@/components/ui/input';

const GuruDiniyahPage = () => {
  const [gurus, setGurus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from('guru')
        .select('*')
        .eq('satuan_pendidikan', 'diniyah')
        .order('nama', { ascending: true });
      if (data) setGurus(data);
      setLoading(false);
    };
    fetch();
  }, []);

  const filtered = gurus.filter(g => 
    g.nama.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (g.mata_pelajaran && g.mata_pelajaran.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16">
      <div className="bg-emerald-900 absolute top-0 left-0 w-full h-[400px] z-0">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-50"></div>
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-12 pt-8">
           <motion.h1 
             initial={{opacity:0, y:-20}} 
             animate={{opacity:1, y:0}} 
             className="text-4xl md:text-5xl font-bold text-white mb-4"
           >
             Dewan Guru Diniyah
           </motion.h1>
           <motion.p 
             initial={{opacity:0}} 
             animate={{opacity:1}} 
             transition={{delay:0.2}} 
             className="text-emerald-100 text-lg max-w-2xl mx-auto"
           >
             Mengenal lebih dekat para asatidz dan asatidzah yang membimbing santri Madrasah Diniyah Al-Hamid.
           </motion.p>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-lg mb-12 max-w-xl mx-auto flex items-center border border-emerald-100">
           <Search className="text-gray-400 w-5 h-5 mr-3" />
           <Input 
             placeholder="Cari nama guru atau mata pelajaran..." 
             className="border-none shadow-none focus-visible:ring-0 text-base h-10"
             value={searchTerm}
             onChange={e => setSearchTerm(e.target.value)}
           />
        </div>

        <Breadcrumb items={[
          { label: 'Pendidikan', href: '/pendidikan' },
          { label: 'Madrasah Diniyah', href: '/pendidikan/diniyah' },
          { label: 'Daftar Guru', href: null }
        ]} />

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-emerald-600" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-8">
            {filtered.length > 0 ? filtered.map((guru, idx) => (
              <motion.div
                key={guru.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 group"
              >
                <div className="aspect-square bg-gray-100 relative overflow-hidden">
                   {guru.foto_url ? (
                     <img src={guru.foto_url} alt={guru.nama} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                   ) : (
                     <div className="w-full h-full flex items-center justify-center bg-emerald-50 text-emerald-200">
                       <User className="w-20 h-20" />
                     </div>
                   )}
                   <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                      <p className="text-white text-sm font-medium"><MapPin className="w-3 h-3 inline mr-1" /> {guru.alamat || 'Alamat tidak tersedia'}</p>
                   </div>
                </div>
                <div className="p-5">
                   <h3 className="font-bold text-lg text-gray-900 mb-1 line-clamp-1 group-hover:text-emerald-600 transition-colors">{guru.nama}</h3>
                   <div className="flex items-center text-sm text-gray-500 mb-3">
                     <Book className="w-4 h-4 mr-1.5 text-emerald-500" />
                     <span className="truncate">{guru.mata_pelajaran || 'Pengajar Diniyah'}</span>
                   </div>
                </div>
              </motion.div>
            )) : (
              <div className="col-span-full text-center py-12 bg-white rounded-2xl border border-dashed border-gray-300">
                <p className="text-gray-500">Belum ada data guru yang ditemukan.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default GuruDiniyahPage;