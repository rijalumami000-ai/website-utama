import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { motion } from 'framer-motion';
import { MessageCircle, Quote, RefreshCcw, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import InfiniteCarousel from '@/components/InfiniteCarousel';

const TestimonialPage = () => {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTestimonials = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: err } = await supabase
        .from('testimonial')
        .select('*')
        .order('created_at', { ascending: false });

      if (err) throw err;
      setTestimonials(data || []);
    } catch (err) {
      console.error(err);
      setError('Gagal memuat data testimonial. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const alumniTestimonials = testimonials.filter(t => t.tipe === 'alumni');
  const waliSantriTestimonials = testimonials.filter(t => t.tipe === 'wali_santri');

  const renderTestimoniCard = (item, typeColor) => (
    <div className="h-full py-4">
      <div className={`relative h-full bg-gradient-to-br from-white to-${typeColor}-50 p-6 md:p-8 rounded-2xl shadow-sm hover:shadow-md border border-${typeColor}-100 transition-all flex flex-col`}>
        <Quote className={`absolute top-6 right-6 w-10 h-10 text-${typeColor}-100 opacity-50`} />
        <div className="flex-grow mb-6">
           <p className="text-gray-700 leading-relaxed italic relative z-10 text-sm md:text-base">"{item.text}"</p>
        </div>
        <div className={`flex items-center gap-4 pt-4 border-t border-${typeColor}-100/50 mt-auto`}>
          {item.foto_url ? (
            <img src={item.foto_url} alt={item.nama} className={`w-12 h-12 md:w-16 md:h-16 rounded-full object-cover ring-2 ring-${typeColor}-200 shadow-sm flex-shrink-0`} />
          ) : (
            <div className={`w-12 h-12 md:w-16 md:h-16 rounded-full bg-${typeColor}-100 flex items-center justify-center text-${typeColor}-500 flex-shrink-0 shadow-sm`}>
              <User className="w-6 h-6 md:w-8 md:h-8" />
            </div>
          )}
          <div>
            <h4 className="font-bold text-gray-900 text-sm md:text-base">{item.nama}</h4>
            <span className={`text-xs md:text-sm text-${typeColor}-700 font-medium px-2 py-0.5 rounded-full bg-${typeColor}-100/50 inline-block mt-1`}>
              {item.tipe === 'alumni' ? 'Alumni' : 'Wali Santri'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-24 md:pb-20">
      <div className="container mx-auto px-4 overflow-hidden">
        
        {/* Header Section */}
        <div className="text-center mb-12 md:mb-16 max-w-3xl mx-auto">
          <motion.div 
            initial={{ scale: 0 }} animate={{ scale: 1 }}
            className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm"
          >
            <MessageCircle className="w-8 h-8 text-blue-600" />
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="text-3xl md:text-5xl font-bold text-gray-900 mb-4"
          >
            Suara Hati Keluarga Besar Al-Hamid
          </motion.h1>
          <motion.p 
             initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
             className="text-gray-600 text-lg"
          >
            Dengarkan pengalaman langsung dari para alumni yang telah lulus dan wali santri yang mempercayakan pendidikan putra-putrinya kepada kami.
          </motion.p>
        </div>

        {error ? (
          <div className="text-center py-12">
            <p className="text-red-500 mb-4">{error}</p>
            <Button onClick={fetchTestimonials} variant="outline" className="gap-2">
              <RefreshCcw className="w-4 h-4" /> Coba Lagi
            </Button>
          </div>
        ) : loading ? (
          <div className="space-y-12">
             <Skeleton className="w-full h-[300px] rounded-2xl" />
             <Skeleton className="w-full h-[300px] rounded-2xl" />
          </div>
        ) : (
          <div className="space-y-16">
            
            {/* Alumni Carousel */}
            <div>
              <div className="flex items-center gap-3 mb-6 px-2">
                 <div className="h-8 w-1.5 bg-blue-600 rounded-full"></div>
                 <h2 className="text-2xl font-bold text-gray-800">Kisah Sukses Alumni</h2>
              </div>
              
              {alumniTestimonials.length === 0 ? (
                <div className="p-8 text-center bg-white rounded-xl border border-dashed border-gray-300 text-gray-500 mx-2">
                  Belum ada testimoni alumni.
                </div>
              ) : (
                <div className="-mx-2">
                  <InfiniteCarousel 
                    items={alumniTestimonials}
                    renderItem={(item) => renderTestimoniCard(item, 'blue')}
                    autoPlayInterval={7000}
                    itemsPerSlideDesktop={2}
                    itemsPerSlideTablet={2}
                    itemsPerSlideMobile={1}
                  />
                </div>
              )}
            </div>

            {/* Wali Santri Carousel */}
            <div>
               <div className="flex items-center gap-3 mb-6 px-2">
                 <div className="h-8 w-1.5 bg-emerald-600 rounded-full"></div>
                 <h2 className="text-2xl font-bold text-gray-800">Kepercayaan Wali Santri</h2>
               </div>

               {waliSantriTestimonials.length === 0 ? (
                <div className="p-8 text-center bg-white rounded-xl border border-dashed border-gray-300 text-gray-500 mx-2">
                  Belum ada testimoni wali santri.
                </div>
              ) : (
                <div className="-mx-2">
                  <InfiniteCarousel 
                    items={waliSantriTestimonials}
                    renderItem={(item) => renderTestimoniCard(item, 'emerald')}
                    autoPlayInterval={8000}
                    itemsPerSlideDesktop={2}
                    itemsPerSlideTablet={2}
                    itemsPerSlideMobile={1}
                  />
                </div>
              )}
            </div>

          </div>
        )}
      </div>
    </div>
  );
};

export default TestimonialPage;