import React from 'react';
import { motion } from 'framer-motion';
import { Building, Target, Users, Phone, Image as ImageIcon, Home, Trophy, MessageSquare, GraduationCap, Youtube } from 'lucide-react';
import { Link } from 'react-router-dom';
import Breadcrumb from '@/components/Breadcrumb';
import { Helmet } from 'react-helmet';

const menuItems = [
  { path: '/profil-pesantren', label: 'Profil Pesantren', icon: Building, color: 'from-blue-500 to-blue-700' },
  { path: '/visi-misi', label: 'Visi & Misi', icon: Target, color: 'from-purple-500 to-purple-700' },
  { path: '/pengasuh', label: 'Pengasuh', icon: Users, color: 'from-emerald-500 to-emerald-700' },
  { path: '/hubungi-kami', label: 'Kontak & Sosmed', icon: Phone, color: 'from-orange-500 to-orange-700' },
  { path: '/galeri', label: 'Galeri', icon: ImageIcon, color: 'from-pink-500 to-pink-700' },
  { path: '/tentang/video', label: 'Galeri Video', icon: Youtube, color: 'from-red-500 to-red-700' },
  { path: '/fasilitas', label: 'Fasilitas', icon: Home, color: 'from-cyan-500 to-cyan-700' },
  { path: '/prestasi', label: 'Prestasi', icon: Trophy, color: 'from-yellow-500 to-yellow-700' },
  { path: '/testimonial', label: 'Testimoni', icon: MessageSquare, color: 'from-indigo-500 to-indigo-700' },
  { path: '/alumni', label: 'Alumni', icon: GraduationCap, color: 'from-red-500 to-red-700' },
  { path: '/kotak-saran', label: 'Kotak Saran', icon: MessageSquare, color: 'from-teal-500 to-teal-700' },
];

const TentangMenuPage = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#1a1a1a] pt-24 pb-16 transition-colors duration-300">
      <Helmet><title>Tentang Kami - Al-Hamid</title></Helmet>
      <div className="container mx-auto px-4">
        <Breadcrumb items={[{ label: 'Tentang Kami', href: null }]} />
        
        <div className="text-center mb-12">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4"
          >
            Tentang Pondok Pesantren
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-gray-600 dark:text-gray-300 text-lg max-w-2xl mx-auto"
          >
            Jelajahi informasi lebih lanjut mengenai profil, fasilitas, prestasi, dan program yang kami miliki.
          </motion.p>
        </div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ staggerChildren: 0.1 }}
          className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 lg:gap-8 max-w-5xl mx-auto"
        >
          {menuItems.map((item, idx) => (
            <motion.div
              key={item.path}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.05, duration: 0.3 }}
            >
              <Link to={item.path}>
                <div className={`bg-gradient-to-br ${item.color} rounded-[12px] md:rounded-[16px] p-4 md:p-6 text-white shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105 h-full flex flex-col items-center justify-center text-center group`}>
                  <div className="bg-white/20 p-3 md:p-4 rounded-full mb-3 md:mb-4 group-hover:scale-110 transition-transform duration-300">
                    <item.icon className="w-6 h-6 md:w-8 md:h-8" />
                  </div>
                  <h3 className="font-bold text-sm md:text-lg">{item.label}</h3>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
};

export default TentangMenuPage;