import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, Home, Book, Download, FileText, Loader2, Users } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';

const PendidikanDiniyahPage = () => {
  const [data, setData] = useState(null);
  const [brosur, setBrosur] = useState(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const fetch = async () => {
      try {
        setLoading(true);
        const { data: pageData } = await supabase.from('pendidikan_nonformal').select('*').eq('nama_satuan', 'Madrasah Diniyah').maybeSingle();
        setData(pageData);

        const { data: brosurData } = await supabase.from('brosur').select('*').eq('satuan_pendidikan', 'Madrasah Diniyah').maybeSingle();
        if (brosurData) setBrosur(brosurData.file_url);
      } catch (err) { console.error(err); } 
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  const handleBrosur = () => {
    if (brosur) window.open(brosur, '_blank');
    else toast({ title: 'Info', description: 'Brosur belum tersedia.' });
  };
  
  const handleGuruClick = () => {
    navigate('/guru-diniyah');
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-emerald-600 w-8 h-8"/></div>;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="relative bg-emerald-900 py-16 md:py-24 px-4 overflow-hidden min-h-[400px] flex items-center">
        <div className="absolute inset-0 z-0">
          <img src={data?.foto_url || 'https://images.unsplash.com/photo-1519817650390-64a93db51149?q=80'} className="w-full h-full object-cover opacity-20 mix-blend-overlay" alt="Hero"/>
          <div className="absolute inset-0 bg-gradient-to-t from-emerald-950 to-transparent"></div>
        </div>
        <div className="relative container mx-auto text-center z-10">
          {data?.logo_url && <motion.img initial={{scale:0}} animate={{scale:1}} src={data.logo_url} className="w-24 h-24 mx-auto mb-6 rounded-full border-4 border-white/20 shadow-xl" />}
          <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} className="inline-flex items-center justify-center p-2 px-4 bg-emerald-800/40 backdrop-blur-md rounded-full mb-6 border border-emerald-500/30">
            <Book className="w-5 h-5 text-emerald-200 mr-2" />
            <span className="text-emerald-100 font-medium text-sm">Pendidikan Non-Formal</span>
          </motion.div>
          <motion.h1 initial={{opacity:0,scale:0.9}} animate={{opacity:1,scale:1}} className="text-3xl md:text-5xl font-bold text-white mb-4 tracking-tight">{data?.judul || 'Madrasah Diniyah'}</motion.h1>
        </div>
      </div>

      <div className="bg-white border-b border-gray-100 shadow-sm sticky top-0 z-20">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center text-sm text-gray-500">
            <Link to="/" className="hover:text-blue-600 flex items-center"><Home className="w-4 h-4 mr-1"/> Home</Link>
            <ChevronRight className="w-4 h-4 mx-2 text-gray-400" />
            <span className="text-gray-900 font-medium">Madrasah Diniyah</span>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 border-l-4 border-emerald-500 pl-4">Tentang Madrasah Diniyah</h2>
              <div className="prose max-w-none text-gray-600 leading-relaxed whitespace-pre-wrap">{data?.deskripsi || 'Deskripsi belum tersedia.'}</div>
            
              <div className="mt-8 pt-8 border-t border-gray-100">
                <Button 
                   onClick={handleGuruClick}
                   className="w-full md:w-auto bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-lg border-0 h-14 px-8 text-lg rounded-xl group transition-all duration-300 hover:scale-[1.02] cursor-pointer"
                >
                   <Users className="w-5 h-5 mr-2" />
                   Lihat Daftar Guru Kami
                   <ChevronRight className="w-5 h-5 ml-2 opacity-70 group-hover:translate-x-1 transition-transform" />
                </Button>
              </div>
            </div>
          </div>
          <div className="lg:col-span-1 space-y-6">
             <div className="bg-white rounded-2xl p-6 shadow-lg border border-emerald-100 sticky top-24">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Informasi Brosur</h3>
                <div className="space-y-3">
                  <Button onClick={handleBrosur} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white justify-start h-12"><FileText className="mr-2 h-5 w-5" /> Lihat Brosur</Button>
                  <Button onClick={handleBrosur} variant="outline" className="w-full border-emerald-200 text-emerald-700 hover:bg-emerald-50 justify-start h-12"><Download className="mr-2 h-5 w-5" /> Download Brosur</Button>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PendidikanDiniyahPage;