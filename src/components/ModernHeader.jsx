import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import DarkModeToggle from '@/components/DarkModeToggle';

const ModernHeader = ({ logo, brandName, brandSub, menuItems, ctaButton, extraActions }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isActive = (path) => {
    if (path === '/' || path === '/psb') {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 font-poppins ${
        isScrolled ? 'glass-header py-2' : 'bg-transparent py-4'
      }`}
    >
      <div className="container mx-auto px-4 md:px-6 flex items-center justify-between h-[60px] md:h-[70px]">
        {/* Logo Section */}
        <Link to={menuItems[0]?.path || '/'} className="flex items-center gap-3 group z-50">
          {logo ? (
            <img src={logo} alt="Logo" className="w-10 h-10 md:w-12 md:h-12 object-contain transition-transform group-hover:scale-105" />
          ) : (
            <div className="w-10 h-10 md:w-12 md:h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg group-hover:scale-105 transition-transform">
              AH
            </div>
          )}
          <div className="flex flex-col">
            <span className="text-lg md:text-xl font-bold text-slate-900 dark:text-white leading-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              {brandName || 'Al-Hamid'}
            </span>
            {brandSub && (
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium hidden md:block">
                {brandSub}
              </span>
            )}
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-8">
          {menuItems.map((item, index) => {
            const active = isActive(item.path);
            return (
              <Link
                key={index}
                to={item.path}
                className={`nav-link-glass text-[15px] font-semibold ${
                  active 
                    ? 'text-blue-600 dark:text-blue-400 active' 
                    : 'text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400'
                }`}
              >
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden lg:flex items-center gap-4">
          {extraActions}
          <DarkModeToggle className="w-9 h-9 border border-slate-200 dark:border-slate-700" />
          {ctaButton && (
            <Link to={ctaButton.path}>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 rounded-full shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5">
                {ctaButton.text}
              </Button>
            </Link>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          className="lg:hidden p-2 text-slate-900 dark:text-white z-50"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: '100vh' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden fixed inset-0 top-[76px] bg-white dark:bg-[#0F172A] z-40 overflow-y-auto border-t border-slate-100 dark:border-slate-800"
          >
            <div className="flex flex-col p-6 gap-6">
              {menuItems.map((item, index) => (
                <Link
                  key={index}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`text-lg font-semibold border-b border-slate-100 dark:border-slate-800 pb-4 ${
                    isActive(item.path) ? 'text-blue-600 dark:text-blue-400' : 'text-slate-800 dark:text-slate-200'
                  }`}
                >
                  {item.name}
                </Link>
              ))}
              <div className="flex flex-col gap-4 mt-4">
                {ctaButton && (
                  <Link to={ctaButton.path} onClick={() => setMobileMenuOpen(false)}>
                    <Button className="w-full bg-blue-600 text-white h-12 text-lg rounded-xl">
                      {ctaButton.text}
                    </Button>
                  </Link>
                )}
                <div className="flex justify-center mt-4">
                  <DarkModeToggle />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};

export default ModernHeader;