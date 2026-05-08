import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import DarkModeToggle from '@/components/DarkModeToggle';
import { getBrandingSettings } from '@/services/settingsService';

const ModernNavbar = ({ logo, brandName: propBrandName, brandSub, menuItems: propMenuItems, ctaButton: propCtaButton, extraActions, variant = 'main' }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dynamicBrandName, setDynamicBrandName] = useState(propBrandName || 'Al-Hamid');
  const [dynamicLogo, setDynamicLogo] = useState(logo);
  const location = useLocation();

  useEffect(() => {
    const fetchBranding = async () => {
      const data = await getBrandingSettings();
      if (data) {
        if (data.brand_name) setDynamicBrandName(data.brand_name);
        if (data.brand_logo) setDynamicLogo(data.brand_logo);
      }
    };
    fetchBranding();

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const menuItems = propMenuItems || [
    { name: 'Beranda', path: '/' },
    { name: 'Tentang', path: '/tentang' },
    { name: 'Pendidikan', path: '/lembaga' },
    { name: 'Berita', path: '/berita' }
  ];

  const ctaButton = propCtaButton || {
    text: 'Hubungi Kami',
    path: '/hubungi-kami'
  };

  const isActive = (path) => {
    if (path === '/' || path === '/psb') {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  const handleLinkClick = (e, path) => {
    setMobileMenuOpen(false);
    if (path.includes('#')) {
      const id = path.split('#')[1];
      const element = document.getElementById(id);
      if (element) {
        e.preventDefault();
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <motion.header
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className={`fixed top-4 left-4 right-4 lg:left-8 lg:right-8 z-50 transition-all duration-300 font-poppins floating-navbar rounded-full px-4 lg:px-6 py-2 md:py-3`}
      aria-label="Main Navigation"
    >
      <div className="flex items-center justify-between h-[50px] md:h-[60px]">
        {/* Logo Section */}
        <Link to={menuItems[0]?.path || '/'} className="flex items-center gap-3 group z-50 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-full pr-4">
          {dynamicLogo ? (
            <img src={dynamicLogo} alt={`${dynamicBrandName} Logo`} className="w-10 h-10 md:w-12 md:h-12 object-contain transition-transform group-hover:scale-105" />
          ) : (
            <div className="w-10 h-10 md:w-12 md:h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg group-hover:scale-105 transition-transform">
              {dynamicBrandName.charAt(0)}
            </div>
          )}
          <div className="flex flex-col">
            <span className="text-lg md:text-xl font-bold text-slate-900 dark:text-white leading-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              {dynamicBrandName}
            </span>
            {brandSub && (
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium hidden md:block">
                {brandSub}
              </span>
            )}
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-2" aria-label="Desktop Menu">
          <ul className="flex items-center gap-1 m-0 p-0">
            {menuItems.map((item, index) => {
              const active = isActive(item.path);
              return (
                <li key={index} className="flex items-center">
                  <Link
                    to={item.path}
                    title={item.tooltip}
                    onClick={(e) => handleLinkClick(e, item.path)}
                    className={`nav-pill block px-4 py-2 rounded-full text-[15px] font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 flex items-center gap-2 ${
                      active 
                        ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 shadow-sm' 
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100/50 dark:hover:bg-slate-800/50'
                    }`}
                    aria-current={active ? 'page' : undefined}
                  >
                    {item.icon && <item.icon className="w-4 h-4" />}
                    {item.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Right Actions */}
        <div className="hidden lg:flex items-center gap-3">
          {extraActions}
          <DarkModeToggle className="w-10 h-10 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors" />
          {ctaButton && (
            <Link to={ctaButton.path} className="focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-full">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-full shadow-md hover:shadow-lg transition-all hover:scale-105">
                {ctaButton.text}
              </Button>
            </Link>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          className={`lg:hidden p-2 text-slate-900 dark:text-white z-50 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-full ${mobileMenuOpen ? 'hamburger-active' : ''}`}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-expanded={mobileMenuOpen}
          aria-label="Toggle navigation menu"
        >
          <div className="w-6 h-5 flex flex-col justify-between">
            <span className="hamburger-line line-1 w-full h-[2px] bg-current rounded-full transform origin-center"></span>
            <span className="hamburger-line line-2 w-full h-[2px] bg-current rounded-full"></span>
            <span className="hamburger-line line-3 w-full h-[2px] bg-current rounded-full transform origin-center"></span>
          </div>
        </button>
      </div>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="lg:hidden absolute top-[calc(100%+16px)] left-0 right-0 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-xl border border-slate-200/50 dark:border-slate-700/50 shadow-2xl rounded-3xl overflow-hidden z-40"
          >
            <nav className="flex flex-col p-6 gap-3" aria-label="Mobile Menu">
              <ul className="flex flex-col gap-2 m-0 p-0">
                {menuItems.map((item, index) => {
                  const active = isActive(item.path);
                  return (
                    <li key={index}>
                      <Link
                        to={item.path}
                        onClick={(e) => handleLinkClick(e, item.path)}
                        className={`block px-5 py-3 rounded-2xl text-lg font-semibold transition-all flex items-center gap-3 ${
                          active 
                            ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' 
                            : 'text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                        }`}
                        aria-current={active ? 'page' : undefined}
                      >
                        {item.icon && <item.icon className="w-5 h-5" />}
                        {item.name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
              
              <div className="h-px bg-slate-100 dark:bg-slate-800 my-2"></div>
              
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between px-2">
                  <span className="text-sm font-medium text-slate-500">Theme & Settings</span>
                  <div className="flex items-center gap-3">
                    {extraActions}
                    <DarkModeToggle className="rounded-full" />
                  </div>
                </div>
                {ctaButton && (
                  <Link to={ctaButton.path} onClick={() => setMobileMenuOpen(false)}>
                    <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white h-12 text-lg font-semibold rounded-full shadow-md">
                      {ctaButton.text}
                    </Button>
                  </Link>
                )}
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};

export default ModernNavbar;