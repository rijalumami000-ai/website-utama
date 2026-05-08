import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, GraduationCap, ChevronLeft, ChevronRight, User, MessageCircle } from 'lucide-react';
import Breadcrumb from '@/components/Breadcrumb';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const InfiniteCarousel = ({ items }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [itemsToShow, setItemsToShow] = useState(1);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) setItemsToShow(4);
      else if (window.innerWidth >= 768) setItemsToShow(3);
      else setItemsToShow(1);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const next = () => {
    setCurrentIndex((prev) => (prev + 1) % items.length);
  };

  const prev = () => {
    setCurrentIndex((prev) => (prev - 1 + items.length) % items.length);
  };

  // Create the visible window of items with proper wrapping
  const visibleItems = [];
  if (items.length > 0) {
    for (let i = 0; i < itemsToShow; i++) {
      const itemIndex = (currentIndex + i) % items.length;
      visibleItems.push({ ...items[itemIndex], virtualId: `${items[itemIndex].id}-${i}` });
    }
  }

  return (
    <div className="relative px-2 md:px-12 py-4">
      <div className="absolute left-0 top-1/2 -translate-y-1/2 z-10">
         <Button 
          variant="outline" 
          size="icon" 
          onClick={prev} 
          className="rounded-full bg-white/90 shadow-lg hover:bg-blue-50 border-blue-100 w-10 h-10 md:w-12 md:h-12"
          aria-label="Previous"
         >
          <ChevronLeft className="w-5 h-5 md:w-6 md:h-6 text-blue-600" />
        </Button>
      </div>
      
      <div className="absolute right-0 top-1/2 -translate-y-1/2 z-10">
        <Button 
          variant="outline" 
          size="icon" 
          onClick={next} 
          className="rounded-full bg-white/90 shadow-lg hover:bg-blue-50 border-blue-100 w-10 h-10 md:w-12 md:h-12"
          aria-label="Next"
        >
          <ChevronRight className="w-5 h-5 md:w-6 md:h-6 text-blue-600" />
        </Button>
      </div>

      <div className="overflow-hidden">
        <motion.div 
          className="flex gap-6"
          layout
        >
           <AnimatePresence mode='popLayout'>
            {visibleItems.map((item) => (
              <motion.div
                key={item.virtualId} // Use virtualId to treat wrapped items as unique for animation
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                className="flex-none w-full md:w-[calc(33.333%-16px)] lg:w-[calc(25%-18px)]"
              >
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center hover:shadow-lg transition-all duration-300 h-full flex flex-col items-center">
                  <div className="w-24 h-24 mb-4 rounded-full p-1 bg-gradient-to-tr from-blue-100 to-indigo-100">
                    <div className="w-full h-full rounded-full overflow-hidden bg-white">
                      {item.foto ? (
                         <img 
                          src={item.foto} 
                          alt={item.nama} 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gray-50 text-gray-400">
                          <User className="w-10 h-10" />
                        </div>
                      )}
                    </div>
                  </div>
                  <h3 className="font-bold text-gray-900 text-lg mb-1 line-clamp-1">{item.nama}</h3>
                  <p className="text-sm text-blue-600 font-medium bg-blue-50 px-3 py-1 rounded-full mb-2">
                    Angkatan {item.tahun_lulus}
                  </p>
                  {item.status && (
                    <p className="text-sm text-gray-500 line-clamp-2">
                      {item.status}
                    </p>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
};

const AlumniPage = () => {
  const [groupedItems, setGroupedItems] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase.from('alumni').select('*').order('tahun_lulus', { ascending: false });
      
      if (data) {
        const grouped = data.reduce((acc, curr) => {
          const year = curr.tahun_lulus || 'Unknown';
          if (!acc[year]) acc[year] = [];
          acc[year].push(curr);
          return acc;
        }, {});
        setGroupedItems(grouped);
      }
      setLoading(false);
    };
    fetch();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16">
      <div className="container mx-auto">
        <div className="px-4 mb-8">
            <Breadcrumb items={[{ label: 'Alumni', href: null }]} />
            
            <div className="text-center mt-8 mb-12">
              <div className="inline-block p-4 rounded-full bg-blue-100 mb-4">
                <GraduationCap className="w-10 h-10 text-blue-600" />
              </div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Alumni Kami</h1>
              <p className="text-gray-600 max-w-2xl mx-auto mb-8">
                Kisah sukses dan jejak langkah para santri yang telah menyelesaikan pendidikan di Pondok Pesantren Al-Hamid Cintamulya.
              </p>
              
              <Link to="/testimonial">
                <Button className="rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white shadow-lg px-8 h-12 text-lg group transition-all duration-300 transform hover:scale-105">
                  <MessageCircle className="w-5 h-5 mr-2" />
                  Lihat Apa Kata Mereka
                </Button>
              </Link>
            </div>
        </div>

        {loading ? (
          <div className="flex justify-center h-64 items-center">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : (
          <div className="space-y-12">
            {Object.keys(groupedItems).sort((a,b) => b-a).map(year => (
              <div key={year} className="mb-8">
                <div className="container px-4 mb-6">
                   <div className="flex items-center gap-4">
                      <div className="h-px bg-gray-200 flex-1"></div>
                      <h2 className="text-2xl font-bold text-blue-900 px-4 py-1 bg-white border border-gray-200 rounded-full shadow-sm">
                        Angkatan {year}
                      </h2>
                      <div className="h-px bg-gray-200 flex-1"></div>
                   </div>
                </div>
                
                {groupedItems[year].length > 0 ? (
                  <InfiniteCarousel items={groupedItems[year]} />
                ) : (
                  <p className="text-center text-gray-500">Data belum tersedia.</p>
                )}
              </div>
            ))}

            {Object.keys(groupedItems).length === 0 && (
              <div className="text-center text-gray-500 py-12 bg-white rounded-xl shadow-sm mx-4 border border-gray-100">
                <User className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <p>Belum ada data alumni yang tersedia saat ini.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AlumniPage;