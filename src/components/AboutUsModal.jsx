import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, Building2, Target, Users, MessageCircle, Phone, 
  Box, Trophy, GraduationCap, ArrowLeft 
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const AboutUsModal = ({ isOpen, onClose }) => {
  const menuItems = [
    { name: 'Profil Pesantren', path: '/profil-pesantren', icon: Building2, description: 'Tentang Al-Hamid' },
    { name: 'Visi & Misi', path: '/visi-misi', icon: Target, description: 'Arah & Tujuan Kami' },
    { name: 'Pengasuh', path: '/pengasuh', icon: Users, description: 'Kyai & Dewan Asatidz' },
    { name: 'Kontak & Sosmed', path: '/hubungi-kami', icon: Phone, description: 'Lokasi & Informasi' },
    { name: 'Galeri', path: '/galeri', icon: Box, description: 'Dokumentasi Kegiatan' },
    { name: 'Fasilitas', path: '/fasilitas', icon: Box, description: 'Sarana Prasarana' },
    { name: 'Prestasi', path: '/prestasi', icon: Trophy, description: 'Capaian Santri' },
    { name: 'Testimoni', path: '/testimonial', icon: MessageCircle, description: 'Kata Mereka' },
    { name: 'Alumni', path: '/alumni', icon: GraduationCap, description: 'Ikatan Alumni' },
  ];

  // Handle ESC key
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden'; // Prevent body scroll
    }
    return () => {
      window.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[100] bg-slate-900/95 backdrop-blur-md flex items-center justify-center overflow-y-auto"
        >
          <div className="container mx-auto px-4 py-8 min-h-screen flex flex-col items-center justify-center relative">
            
            {/* Top Controls - Desktop Only */}
            <div className="absolute top-6 left-4 right-4 justify-between items-center md:max-w-6xl md:mx-auto w-full hidden md:flex">
              <Button 
                onClick={onClose} 
                variant="outline" 
                className="bg-white/10 hover:bg-white/20 text-white border-white/20 gap-2 hover:text-blue-200"
              >
                <ArrowLeft className="w-4 h-4" />
                Kembali
              </Button>
              
              <button 
                onClick={onClose}
                className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all duration-300 group"
                aria-label="Close modal"
              >
                <X className="w-6 h-6 group-hover:rotate-90 transition-transform duration-300" />
              </button>
            </div>

            {/* Mobile Close Icon (Top Right) */}
            <div className="absolute top-4 right-4 md:hidden">
               <button 
                onClick={onClose}
                className="p-2 bg-white/10 text-white rounded-full"
                aria-label="Close modal"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Header */}
            <motion.div 
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="text-center mb-8 mt-12 md:mt-0"
            >
              <h2 className="text-3xl md:text-5xl font-bold text-white mb-3">Tentang Kami</h2>
              <p className="text-blue-200 text-base md:text-lg max-w-2xl mx-auto">
                Mengenal lebih dekat Pondok Pesantren Al-Hamid Cintamulya
              </p>
            </motion.div>
            
            {/* Menu Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 w-full max-w-5xl pb-10">
              {menuItems.map((item, index) => (
                <motion.div
                  key={item.path}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 + 0.2 }}
                >
                  <Link
                    to={item.path}
                    onClick={onClose}
                    className="group block p-4 bg-white/5 border border-white/10 hover:bg-white/10 hover:border-blue-500/50 rounded-xl transition-all duration-300 h-full"
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-blue-600 rounded-lg group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-blue-900/20 shrink-0">
                        <item.icon className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-white group-hover:text-blue-300 transition-colors">
                          {item.name}
                        </h3>
                        <p className="text-gray-400 text-xs group-hover:text-gray-300 transition-colors mt-0.5">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}

              {/* Mobile "Kembali" Button as last grid item */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: menuItems.length * 0.05 + 0.2 }}
                className="md:hidden"
              >
                <button
                  onClick={onClose}
                  className="w-full group block p-4 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 rounded-xl transition-all duration-300 h-full text-left"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-red-600 rounded-lg group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-red-900/20 shrink-0">
                      <ArrowLeft className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white group-hover:text-red-300 transition-colors">
                        Kembali
                      </h3>
                      <p className="text-gray-400 text-xs group-hover:text-gray-300 transition-colors mt-0.5">
                        Tutup Menu
                      </p>
                    </div>
                  </div>
                </button>
              </motion.div>

            </div>

            {/* Footer decoration */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="mt-4 text-white/20 text-xs font-medium tracking-widest uppercase hidden md:block"
            >
              Al-Hamid Cintamulya
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AboutUsModal;