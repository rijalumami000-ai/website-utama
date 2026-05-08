import React, { useState, useEffect } from 'react';
import { Menu, X, Home, Info, BookOpen, Newspaper, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';

const MobileHeader = ({ onOpenAbout }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [logoUrl, setLogoUrl] = useState(null);
  const location = useLocation();

  useEffect(() => {
    const fetchLogo = async () => {
      try {
        const { data } = await supabase
          .from('page_metadata')
          .select('logo_url')
          .eq('page_name', 'home')
          .maybeSingle();
        
        if (data?.logo_url) {
          setLogoUrl(data.logo_url);
        }
      } catch (err) {
        console.error("Error fetching logo", err);
      }
    };
    fetchLogo();
  }, []);

  const handleNavClick = () => {
    // Close the menu
    setIsOpen(false);
    
    // Scroll to top immediately with smooth behavior
    // Using setTimeout with 0ms ensures it runs right after the state update
    // and route transition starts, preventing jank.
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 0);
  };

  const menuVariants = {
    closed: { opacity: 0, height: 0, transition: { duration: 0.3, ease: "easeInOut" } },
    open: { opacity: 1, height: 'auto', transition: { duration: 0.3, ease: "easeInOut" } }
  };

  return (
    <>
      <header className="sticky top-0 inset-x-0 z-50 h-16 bg-white shadow-sm border-b border-gray-200 flex items-center justify-between px-3 sm:px-4 md:hidden w-full">
        {/* Logo & Brand */}
        <Link to="/" className="flex items-center gap-2 min-w-0" onClick={handleNavClick}>
          {logoUrl ? (
             <img src={logoUrl} alt="Logo" className="h-[32px] sm:h-[36px] w-auto object-contain shrink-0" />
          ) : (
             <div className="w-8 h-8 sm:w-9 sm:h-9 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-base shadow-sm shrink-0">AH</div>
          )}
          <span className="font-bold text-gray-900 text-[14px] sm:text-[16px] tracking-tight leading-tight truncate">
            Al-Hamid Cintamulya
          </span>
        </Link>
        
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-2">
          <Link to="/psb" onClick={handleNavClick}>
            <button className="bg-[#3B82F6] text-white py-[6px] px-[8px] sm:py-[8px] sm:px-[12px] rounded-[6px] font-poppins text-[10px] sm:text-[11px] font-bold shadow-sm active:scale-95 transition-transform animate-pulse whitespace-nowrap">
              Daftar PSB
            </button>
          </Link>
          {/* Hamburger */}
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className="p-1.5 text-gray-700 hover:bg-gray-100 rounded-full transition-colors focus:outline-none"
            aria-label="Toggle menu"
          >
            {isOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <Menu className="w-5 h-5 sm:w-6 sm:h-6" />}
          </button>
        </div>
      </header>

      {/* Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial="closed"
            animate="open"
            exit="closed"
            variants={menuVariants}
            className="fixed inset-x-0 top-16 bg-white shadow-xl z-40 overflow-hidden md:hidden border-t border-gray-100 flex flex-col w-full h-[calc(100vh-4rem)]"
          >
            <nav className="flex flex-col p-4 space-y-2 overflow-y-auto pb-24">
              
              <Link
                to="/"
                onClick={handleNavClick}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${
                  location.pathname === '/' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Home className="w-5 h-5" />
                Beranda
              </Link>

              <Link
                to="/tentang"
                onClick={handleNavClick}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${
                  location.pathname === '/tentang' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Info className="w-5 h-5" />
                Tentang
              </Link>

              <Link
                to="/lembaga"
                onClick={handleNavClick}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${
                  location.pathname === '/lembaga' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <BookOpen className="w-5 h-5" />
                Pendidikan
              </Link>

              <Link
                to="/berita"
                onClick={handleNavClick}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${
                  location.pathname === '/berita' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Newspaper className="w-5 h-5" />
                Berita
              </Link>

              <Link
                to="/kegiatan"
                onClick={handleNavClick}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${
                  location.pathname === '/kegiatan' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Calendar className="w-5 h-5" />
                Kegiatan
              </Link>
              
              <Link
                to="/psb"
                onClick={handleNavClick}
                className="mt-4 block"
              >
                <Button className="w-full bg-[#3B82F6] hover:bg-[#1E40AF] font-bold h-12 rounded-xl text-[14px] text-white">
                  Pendaftaran Santri Baru (PSB)
                </Button>
              </Link>

            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default MobileHeader;