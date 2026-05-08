import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Newspaper, Calendar, LayoutGrid, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';

const SettingBeritaPage = () => {
  const navigate = useNavigate();

  const settingsCards = [
    {
      title: 'Kategori Topik Berita',
      description: 'Kelola kategori dan topik untuk mengelompokkan berita dan artikel pondok pesantren.',
      icon: LayoutGrid,
      color: 'bg-indigo-100 text-indigo-600',
      path: '/admin/berita/kategori'
    },
    {
      title: 'Kelola Berita',
      description: 'Tambah, edit, dan publikasikan berita terbaru seputar kegiatan dan informasi pondok.',
      icon: Newspaper,
      color: 'bg-blue-100 text-blue-600',
      path: '/admin/berita/list'
    },
    {
      title: 'Kelola Kegiatan',
      description: 'Atur jadwal, dokumentasi, dan detail kegiatan yang akan atau telah berlangsung.',
      icon: Calendar,
      color: 'bg-emerald-100 text-emerald-600',
      path: '/admin/kegiatan/list'
    }
  ];

  return (
    <div className="p-6 font-poppins min-h-screen bg-[#F8FAFC]">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-[#0F172A] mb-2">Setting Berita & Kegiatan</h1>
        <p className="text-slate-500">Pusat pengaturan konten publikasi, artikel, dan jadwal kegiatan Pesantren.</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {settingsCards.map((card, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            whileHover={{ scale: 1.03 }}
            className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-xl border border-slate-100 transition-all duration-300 flex flex-col h-full"
          >
            <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-6 ${card.color}`}>
              <card.icon className="w-7 h-7" />
            </div>
            
            <h3 className="text-xl font-bold text-[#0F172A] mb-3">{card.title}</h3>
            <p className="text-slate-500 mb-8 flex-grow leading-relaxed">
              {card.description}
            </p>
            
            <Button 
              onClick={() => navigate(card.path)}
              className="w-full bg-[#3B82F6] hover:bg-[#1E40AF] text-white font-medium rounded-xl h-12 shadow-md transition-colors"
            >
              Kelola <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default SettingBeritaPage;