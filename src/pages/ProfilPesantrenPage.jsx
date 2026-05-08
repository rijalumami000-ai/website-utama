import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { motion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import Breadcrumb from '@/components/Breadcrumb';
import { Skeleton } from "@/components/ui/skeleton";

const ProfilPesantrenPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: result, error } = await supabase
          .from('profil_pesantren')
          .select('*')
          .limit(1);
        
        if (error) {
          throw error;
        }

        if (result && result.length > 0) {
          setData(result[0]);
        }
      } catch (error) {
        console.error("Error fetching profil:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 pt-24 pb-16">
        <div className="container mx-auto px-4 space-y-8">
          <Skeleton className="h-8 w-48 mb-6" />
          <Skeleton className="w-full h-[400px] rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-slate-50 pt-32 pb-16 flex flex-col items-center justify-center text-center px-4">
        <div className="bg-white p-8 rounded-2xl shadow-lg max-w-md w-full border border-gray-100">
          <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Profil Belum Diatur</h2>
          <p className="text-gray-500">
            Mohon maaf, admin belum mengatur informasi profil pesantren. Silakan kunjungi halaman ini kembali nanti.
          </p>
        </div>
      </div>
    );
  }

  const heroImage = (data.images && data.images.length > 0) 
    ? data.images[0] 
    : 'https://images.unsplash.com/photo-1598556885317-0985834891b6?q=80&w=2000';

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16">
      <div className="container mx-auto px-4">
        <Breadcrumb items={[{ label: 'Profil Pesantren', href: null }]} />
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.5 }}
          className="space-y-10"
        >
          {/* Hero Section */}
          <div className="relative h-[300px] md:h-[500px] rounded-3xl overflow-hidden shadow-2xl group">
            <div className="absolute inset-0 bg-slate-900/20 group-hover:bg-slate-900/10 transition-colors duration-500 z-10"></div>
            <img 
              src={heroImage} 
              alt={data.judul} 
              className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/50 to-transparent flex flex-col justify-end p-6 md:p-12 z-20">
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-4 tracking-tight"
              >
                {data.judul}
              </motion.h1>
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: "100px" }}
                className="h-2 bg-blue-500 rounded-full mb-4"
              />
            </div>
          </div>

          {/* Content Section - Full Width */}
          <div className="max-w-5xl mx-auto">
            <div className="bg-white rounded-3xl p-8 md:p-12 shadow-xl border border-gray-100">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-8 flex items-center">
                <span className="w-2 h-8 bg-blue-600 rounded-full mr-3"></span>
                Deskripsi Lengkap
              </h2>
              <div className="prose prose-lg prose-blue max-w-none text-gray-600 leading-relaxed whitespace-pre-wrap">
                {data.deskripsi}
              </div>
              
              {data.konten && (
                <div className="mt-10 pt-10 border-t border-gray-100">
                  <div className="prose prose-lg max-w-none text-gray-600" dangerouslySetInnerHTML={{ __html: data.konten.replace(/\n/g, '<br/>') }} />
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ProfilPesantrenPage;