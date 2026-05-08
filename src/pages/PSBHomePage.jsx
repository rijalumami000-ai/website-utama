import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Helmet } from 'react-helmet';
import DarkModeToggle from '@/components/DarkModeToggle';
import { ArrowLeft } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import PSBBottomNavigation from '@/components/PSBBottomNavigation';

const PSBHomePage = () => {
  const [settings, setSettings] = useState({
    title: 'Pendaftaran Santri Baru (PSB)',
    subtitle: 'Selamat datang di portal pendaftaran santri baru Pondok Pesantren Al-Hamid Cintamulya. Siapkan berkas dan data diri Anda untuk memulai pendaftaran.',
    cta: 'Mulai Pendaftaran',
    bg: null
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const { data, error } = await supabase
          .from('psb_settings')
          .select('*')
          .in('setting_key', ['hero_title', 'hero_subtitle', 'hero_cta_text', 'hero_background']);
          
        if (!error && data) {
          const s = { ...settings };
          data.forEach(item => {
            const val = typeof item.setting_value === 'string' ? item.setting_value.replace(/^"|"$/g, '') : item.setting_value;
            if (val) {
              if (item.setting_key === 'hero_title') s.title = val;
              if (item.setting_key === 'hero_subtitle') s.subtitle = val;
              if (item.setting_key === 'hero_cta_text') s.cta = val;
              if (item.setting_key === 'hero_background') s.bg = val;
            }
          });
          setSettings(s);
        }
      } catch (err) {
        console.error('Error fetching psb home settings:', err);
      }
    };
    fetchSettings();
  }, []);

  return (
    <div className="min-h-screen pb-24 md:pb-0 transition-colors duration-300 relative bg-slate-50 dark:bg-[#1a1a1a]">
      {settings.bg && (
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${settings.bg})` }}
        >
          <div className="absolute inset-0 bg-white/60 dark:bg-black/70 backdrop-blur-[3px]"></div>
        </div>
      )}

      <Helmet><title>{settings.title} - Al-Hamid</title></Helmet>
      
      {/* Back to Home Button */}
      <div className="absolute top-4 left-4 md:top-6 md:left-6 z-50">
        <Link to="/" className="flex items-center gap-2 text-slate-800 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-white/50 dark:hover:bg-gray-800/50 px-3 py-2 rounded-lg transition-all duration-300 font-medium text-sm md:text-base bg-white/30 backdrop-blur-md">
          <ArrowLeft className="w-5 h-5" />
          <span>Kembali ke Home</span>
        </Link>
      </div>

      <div className="absolute top-4 right-4 md:top-6 md:right-6 z-50">
        <DarkModeToggle className="bg-white/30 backdrop-blur-md border border-slate-200/50 dark:border-slate-700/50" />
      </div>

      <div className="container mx-auto px-4 pt-32 pb-24 text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-3xl mx-auto"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-6 drop-shadow-sm">
            {settings.title}
          </h1>
          <p className="text-lg text-slate-700 dark:text-gray-300 mb-10 drop-shadow-sm">
            {settings.subtitle}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Link to="/psb/pendaftaran">
              <Button className="w-full h-16 text-lg font-bold bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all">
                {settings.cta}
              </Button>
            </Link>
            <Link to="/psb/cek-status">
              <Button variant="outline" className="w-full h-16 text-lg font-bold border-2 border-blue-600 text-blue-600 hover:bg-blue-50 dark:border-blue-400 dark:text-blue-400 dark:hover:bg-slate-800/80 bg-white/50 dark:bg-transparent backdrop-blur-sm rounded-xl shadow-lg hover:shadow-xl transition-all">
                Cek Status Pendaftaran
              </Button>
            </Link>
          </div>
          
          <div className="mt-8">
            <Link to="/psb/informasi" className="text-blue-700 dark:text-blue-400 hover:underline font-semibold drop-shadow-sm bg-white/50 dark:bg-black/50 px-4 py-2 rounded-full backdrop-blur-sm inline-block">
              Pelajari Alur Pendaftaran & Informasi Selengkapnya &rarr;
            </Link>
          </div>
        </motion.div>
      </div>

      <PSBBottomNavigation />
    </div>
  );
};

export default PSBHomePage;