import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ChevronRight, Home, GraduationCap, BookOpen, School, Book } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/customSupabaseClient';
const LembagaPendidikanPage = () => {
  const [images, setImages] = useState({
    mts: 'https://images.unsplash.com/photo-1598556851364-3855018653f2?q=80&w=2574',
    mai: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80',
    diniyah: 'https://images.unsplash.com/photo-1519817650390-64a93db51149?q=80',
    murottal: 'https://images.unsplash.com/photo-1609599006353-e629aaabfeae?q=80'
  });
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const fetchImages = async () => {
      try {
        const {
          data
        } = await supabase.from('lembaga_images').select('lembaga_type, image_url');
        if (data) {
          const newImages = {
            ...images
          };
          data.forEach(item => {
            if (item.image_url) {
              newImages[item.lembaga_type] = item.image_url;
            }
          });
          setImages(newImages);
        }
      } catch (err) {
        console.error("Failed to load images", err);
      } finally {
        setLoading(false);
      }
    };
    fetchImages();
  }, []);
  const institutions = [{
    id: 1,
    title: 'MTs (Madrasah Tsanawiyah)',
    description: 'Pendidikan tingkat menengah pertama dengan kurikulum terpadu antara agama dan umum.',
    path: '/lembaga/mts-ma',
    icon: School,
    color: 'text-orange-600',
    bgColor: 'bg-orange-50',
    borderColor: 'border-orange-100',
    imageKey: 'mts'
  }, {
    id: 2,
    title: 'MAI (Madrasah Aliyah)',
    description: 'Pendidikan tingkat menengah atas yang mencetak lulusan berilmu amaliah dan beramal ilmiah.',
    path: '/lembaga/mai-ma',
    icon: GraduationCap,
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-100',
    imageKey: 'mai'
  }, {
    id: 3,
    title: 'Madrasah Diniyah',
    description: 'Pendidikan keagamaan non-formal untuk memperdalam ilmu agama Islam dan kitab kuning.',
    path: '/pendidikan/diniyah',
    icon: Book,
    color: 'text-teal-600',
    bgColor: 'bg-teal-50',
    borderColor: 'border-teal-100',
    imageKey: 'diniyah'
  }, {
    id: 4,
    title: 'Tahfidz & Murottal',
    description: 'Program khusus menghafal dan memperbaiki bacaan Al-Qur\'an dengan metode yang efektif.',
    path: '/pendidikan/murottal',
    icon: BookOpen,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-100',
    imageKey: 'murottal'
  }];
  return <div className="min-h-screen bg-gray-50 pb-20">
      {/* Hero Section */}
      <div className="bg-blue-900 py-16 px-4 text-center">
        <motion.div initial={{
        opacity: 0,
        y: 20
      }} animate={{
        opacity: 1,
        y: 0
      }} className="container mx-auto">
          <h1 className="text-3xl md:text-5xl font-bold text-white mb-4">Lembaga Pendidikan</h1>
          <p className="text-blue-100 max-w-2xl mx-auto text-lg">Menyelenggarakan pendidikan formal dan non-formal yang berkualitas.</p>
        </motion.div>
      </div>

      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-100 shadow-sm sticky top-0 z-20">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center text-sm text-gray-500">
            <Link to="/" className="hover:text-blue-600 flex items-center transition-colors">
              <Home className="w-4 h-4 mr-1" /> Home
            </Link>
            <ChevronRight className="w-4 h-4 mx-2 text-gray-400" />
            <span className="text-gray-900 font-medium">Lembaga Pendidikan</span>
          </div>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {institutions.map((item, index) => {
          const Icon = item.icon;
          return <motion.div key={item.id} initial={{
            opacity: 0,
            y: 20
          }} animate={{
            opacity: 1,
            y: 0
          }} transition={{
            delay: index * 0.1
          }}>
                <Link to={item.path} className="group block h-full">
                  <div className={`bg-white rounded-2xl overflow-hidden border ${item.borderColor} shadow-sm hover:shadow-xl transition-all duration-300 h-full flex flex-col hover:-translate-y-1`}>
                    
                    {/* Image Area */}
                    <div className="h-40 overflow-hidden relative bg-gray-200">
                      <img src={images[item.imageKey]} alt={item.title} className={`w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ${loading ? 'opacity-0' : 'opacity-100'}`} />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-60"></div>
                      <div className={`absolute bottom-3 left-3 p-2 rounded-lg ${item.bgColor} shadow-lg`}>
                        <Icon className={`w-6 h-6 ${item.color}`} />
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-6 flex flex-col flex-grow">
                      <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-gray-600 text-sm leading-relaxed mb-6 flex-grow">
                        {item.description}
                      </p>
                      
                      <div className="flex items-center text-sm font-semibold text-blue-600 group-hover:translate-x-1 transition-transform">
                        Selengkapnya <ChevronRight className="w-4 h-4 ml-1" />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>;
        })}
        </div>
      </div>
    </div>;
};
export default LembagaPendidikanPage;