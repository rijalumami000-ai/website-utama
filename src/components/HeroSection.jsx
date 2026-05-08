import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { supabase } from '@/lib/customSupabaseClient';
import DarkModeToggle from '@/components/DarkModeToggle';

const HeroSection = () => {
  const [bgImage, setBgImage] = useState(null);
  
  useEffect(() => {
    const fetchData = async () => {
      const { data: metaData } = await supabase.from('page_metadata').select('background_image_home_website').eq('page_name', 'home').maybeSingle();
      if (metaData?.background_image_home_website) {
        setBgImage(metaData.background_image_home_website);
      }
    };
    fetchData();
  }, []);
  
  return (
    <section id="home" className="relative min-h-[80vh] flex items-center justify-center overflow-hidden pt-0 -mt-20 dark:bg-[#1a1a1a]"> 
      {bgImage ? (
        <div className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat transition-all duration-700" style={{
          backgroundImage: `url('${bgImage}')`,
          filter: 'blur(3px) brightness(0.8)',
          transform: 'scale(1.05)'
        }} />
      ) : (
        <div className="absolute inset-0 z-0 bg-gradient-to-br from-[#0F172A] to-[#1E40AF] dark:from-[#0a0f1c] dark:to-[#0f2057] transition-colors duration-300" />
      )}
      <div className="absolute inset-0 z-10 bg-black/40 dark:bg-black/60" />

      {/* Dark Mode Toggle specifically requested here too */}
      <div className="absolute top-24 right-4 z-50 md:hidden">
         <DarkModeToggle />
      </div>

      <div className="relative z-20 container mx-auto px-4 text-center mt-20">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }}>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4 }} className="text-[32px] md:text-[48px] lg:text-[56px] font-bold text-[#FFFFFF] mb-4 leading-[1.2] font-poppins text-center" style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.8)' }}>
            Pondok Pesantren Al-Hamid
            <br />
            <span className="text-[#FFFFFF] text-[16px] md:text-[20px] lg:text-[24px] block mt-2 font-normal leading-[1.4] font-poppins">
              Cintamulya, Candipuro, Lampung Selatan
            </span>
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.6 }} className="text-[14px] md:text-[16px] lg:text-[18px] text-[#FFFFFF] mb-8 max-w-2xl mx-auto font-normal leading-[1.5] font-poppins text-center" style={{ textShadow: '1px 1px 3px rgba(0,0,0,0.8)' }}>
            Jl. S. Parman No 07 Desa Cintamulya, kec. Candipuro Kab. Lampung Selatan
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.8 }} className="flex flex-col gap-4 items-center">
            <div className="flex flex-col sm:flex-row gap-4 mt-4">
              <Link to="/psb/pendaftaran">
                <Button className="bg-[#FFFFFF] text-[#1E293B] border border-[#E2E8F0] px-6 py-6 rounded-lg font-poppins text-[16px] font-bold hover:bg-slate-50 dark:hover:bg-gray-200 shadow-md hover:shadow-xl transition-all duration-300 ease-in-out hover:-translate-y-1">
                  Pendaftaran Santri Baru
                </Button>
              </Link>
              
              <Link to="/hubungi-kami">
                <Button variant="outline" className="bg-transparent backdrop-blur-md text-[#FFFFFF] border border-[#FFFFFF]/30 px-6 py-6 rounded-lg font-poppins text-[16px] font-bold hover:bg-[#FFFFFF]/10 hover:text-[#FFFFFF] shadow-md transition-all duration-300 ease-in-out hover:-translate-y-1">
                  Hubungi Kami
                </Button>
              </Link>
            </div>
          </motion.div>
        </motion.div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#FFFFFF] dark:from-[#1a1a1a] to-transparent z-10 transition-colors duration-300" />
    </section>
  );
};
export default HeroSection;