import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Info, FileText, Search } from 'lucide-react';
import { motion } from 'framer-motion';

const PSBMobileBottomMenu = () => {
  const location = useLocation();

  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems = [
    { path: '/psb', icon: Home, label: 'Beranda' },
    { path: '/psb/informasi', icon: Info, label: 'Informasi' },
    { path: '/psb/pendaftaran', icon: FileText, label: 'Daftar' },
    { path: '/psb/cek-status', icon: Search, label: 'Status' }
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 font-poppins pb-safe">
      {/* Premium Glassmorphism Background with Gradient Overlay */}
      <div className="absolute inset-0 bg-white/70 dark:bg-[#0B1120]/80 backdrop-blur-2xl border-t border-white/40 dark:border-slate-800/60 shadow-[0_-8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_-8px_30px_rgba(0,0,0,0.2)]" />
      
      <div className="relative flex justify-around items-center h-[72px] px-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={handleScrollToTop}
              className="relative flex flex-col items-center justify-center w-full h-full group touch-manipulation"
            >
              <div className="relative flex flex-col items-center justify-center">
                {/* Active Indicator Pill */}
                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute -inset-x-3 -inset-y-2 bg-blue-50 dark:bg-blue-900/30 rounded-2xl -z-10"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                
                <Icon 
                  className={`w-6 h-6 mb-1 transition-all duration-300 ease-out group-hover:scale-110 ${
                    isActive 
                      ? 'text-blue-600 dark:text-blue-400 drop-shadow-[0_2px_8px_rgba(37,99,235,0.4)]' 
                      : 'text-slate-500 dark:text-slate-400 group-hover:text-slate-800 dark:group-hover:text-slate-200'
                  }`} 
                  strokeWidth={isActive ? 2.5 : 2}
                />
                
                <span 
                  className={`text-[11px] tracking-wide transition-all duration-300 ease-out ${
                    isActive 
                      ? 'font-bold text-blue-600 dark:text-blue-400' 
                      : 'font-medium text-slate-500 dark:text-slate-400 group-hover:text-slate-800 dark:group-hover:text-slate-200'
                  }`}
                >
                  {item.label}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default PSBMobileBottomMenu;