import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, Home, School, Download, FileText, Loader2, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';

const LembagaMtsPage = () => {
  const [data, setData] = useState(null);
  const [brosur, setBrosur] = useState(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetch = async () => {
      try {
        setLoading(true);
        // Fetch page content
        const { data: pageData } = await supabase
          .from('lembaga_formal')
          .select('*')
          .eq('nama_lembaga', 'MTs MA')
          .maybeSingle();
        
        setData(pageData);

        // Fetch brosur
        const { data: brosurData } = await supabase
          .from('brosur')
          .select('*')
          .eq('satuan_pendidikan', 'Madrasah Tsanawiyah')
          .maybeSingle();
        
        if (brosurData) setBrosur(brosurData.file_url);

      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const handleBrosur = (action) => {
    if (brosur) {
      window.open(brosur, '_blank');
    } else {
      toast({ title: 'Info', description: 'Brosur belum tersedia.' });
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-orange-600 w-8 h-8"/></div>;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Hero Section */}
      <div className="relative bg-orange-800 py-16 md:py-24 px-4 overflow-hidden min-h-[400px] flex items-center">
        <div className="absolute inset-0 z-0">
          <img 
            src={data?.foto_url || 'https://images.unsplash.com/photo-1598556851364-3855018653f2?q=80&w=2574'} 
            className="w-full h-full object-cover opacity-20 mix-blend-overlay"
            alt="Hero Background"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-orange-900 to-transparent"></div>
        </div>
        
        <div className="relative container mx-auto text-center z-10">
          {data?.logo_url && (
            <motion.img 
              initial={{ scale: 0 }} animate={{ scale: 1 }}
              src={data.logo_url} 
              className="w-24 h-24 mx-auto mb-6 rounded-full border-4 border-white/20 shadow-xl"
              alt="Logo"
            />
          )}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center justify-center p-2 px-4 bg-orange-900/40 backdrop-blur-md rounded-full mb-6 border border-orange-500/30"
          >
            <School className="w-5 h-5 text-orange-200 mr-2" />
            <span className="text-orange-100 font-medium text-sm">Lembaga Formal</span>
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-3xl md:text-5xl font-bold text-white mb-4 tracking-tight"
          >
            {data?.judul || 'MTs MA Cintamulya'}
          </motion.h1>
        </div>
      </div>

      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-100 shadow-sm sticky top-0 z-20">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center text-sm text-gray-500">
            <Link to="/" className="hover:text-blue-600 flex items-center"><Home className="w-4 h-4 mr-1"/> Home</Link>
            <ChevronRight className="w-4 h-4 mx-2 text-gray-400" />
            <span className="text-gray-900 font-medium">MTs MA Cintamulya</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 border-l-4 border-orange-500 pl-4">Tentang Madrasah</h2>
              <div className="prose max-w-none text-gray-600 leading-relaxed whitespace-pre-wrap">
                {data?.deskripsi || 'Deskripsi belum tersedia.'}
              </div>
            </div>
          </div>

          <div className="lg:col-span-1 space-y-6">
             {data?.website_url && (
               <div className="mb-5">
                 <a href={data.website_url.startsWith('http') ? data.website_url : `https://${data.website_url}`} target="_blank" rel="noopener noreferrer" className="block w-full">
                   <button className="w-full flex items-center justify-center bg-blue-600 hover:bg-blue-800 text-white font-bold text-[14px] md:text-[16px] px-3 md:px-4 py-2.5 md:py-3.5 rounded-xl hover:scale-105 transition-all duration-300 shadow-md hover:shadow-lg">
                     <ExternalLink className="mr-2 w-5 h-5" /> Kunjungi Website
                   </button>
                 </a>
               </div>
             )}

             <div className="bg-white rounded-2xl p-6 shadow-lg border border-orange-100 sticky top-24">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Informasi Brosur</h3>
                <div className="space-y-3">
                  <Button onClick={() => handleBrosur('view')} className="w-full bg-orange-600 hover:bg-orange-700 text-white justify-start h-12">
                    <FileText className="mr-2 h-5 w-5" /> Lihat Brosur
                  </Button>
                  <Button onClick={() => handleBrosur('download')} variant="outline" className="w-full border-orange-200 text-orange-700 hover:bg-orange-50 justify-start h-12">
                    <Download className="mr-2 h-5 w-5" /> Download Brosur
                  </Button>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LembagaMtsPage;