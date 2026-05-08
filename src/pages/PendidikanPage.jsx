import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, GraduationCap, School, Book, FileText, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { Link } from 'react-router-dom';

const PendidikanPage = () => {
  const [psbLink, setPsbLink] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: psbData } = await supabase.from('tombol_psb').select('link_psb').single();
        if (psbData) setPsbLink(psbData.link_psb);
      } catch (error) { console.error(error); }
    };
    fetchData();
  }, []);

  const educationUnits = [
    {
      title: "Madrasah Diniyah",
      description: "Pendidikan agama dasar yang fokus pada pembentukan karakter dan pemahaman dasar Islam.",
      icon: Book,
      color: "bg-emerald-100 text-emerald-600",
      link: "/pendidikan/diniyah"
    },
    {
      title: "Pendidikan Murottilil Qur'an (PMQ)", // Changed title here
      description: "Program khusus tahfidz dan tahsin Al-Qur'an dengan metode pembelajaran yang efektif.",
      icon: BookOpen,
      color: "bg-blue-100 text-blue-600",
      link: "/pendidikan/murottal"
    },
    {
      title: "Madrasah Tsanawiyah",
      description: "Jenjang pendidikan menengah pertama yang memadukan kurikulum nasional dan kepesantrenan.",
      icon: School,
      color: "bg-orange-100 text-orange-600",
      link: "/lembaga/mts-ma"
    },
    {
      title: "Madrasah Aliyah",
      description: "Jenjang pendidikan menengah atas untuk mempersiapkan santri ke perguruan tinggi dan masyarakat.",
      icon: GraduationCap,
      color: "bg-purple-100 text-purple-600",
      link: "/lembaga/mai-ma"
    }
  ];

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="relative bg-slate-900 py-24 px-4 text-center overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80')] bg-cover bg-center opacity-10"></div>
        <div className="relative z-10 container mx-auto">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl md:text-5xl font-bold text-white mb-4"
          >
            Pendidikan
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-blue-100 max-w-2xl mx-auto text-lg"
          >
            Membangun generasi unggul yang berilmu amaliah dan beramal ilmiah
          </motion.p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16 pb-32">
        <motion.div 
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto"
        >
          {educationUnits.map((unit) => (
            <motion.div 
              key={unit.title}
              variants={item}
              className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 group flex flex-col"
            >
              <div className="flex items-start justify-between mb-6">
                <div className={`p-4 rounded-xl ${unit.color} transition-transform group-hover:scale-110 duration-300`}>
                  <unit.icon className="w-8 h-8" />
                </div>
              </div>
              
              <h3 className="text-xl font-bold text-gray-900 mb-3">{unit.title}</h3>
              <p className="text-gray-600 mb-8 flex-grow leading-relaxed">{unit.description}</p>
              
              <Link to={unit.link} className="block">
                <Button 
                  variant="outline"
                  className="w-full justify-between h-12 text-gray-700 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 group-hover:border-blue-200"
                >
                  <span className="font-medium">Lihat Info Lengkap</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
            </motion.div>
          ))}
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="mt-24 text-center"
        >
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-10 md:p-16 shadow-2xl max-w-5xl mx-auto text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-white opacity-5 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-white opacity-5 rounded-full blur-3xl"></div>
            
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Ingin Menjadi Bagian Dari Kami?</h2>
            <p className="text-blue-100 mb-10 max-w-xl mx-auto text-lg">
              Pendaftaran Santri Baru (PSB) dibuka untuk tahun ajaran baru. Segera daftarkan putra-putri Anda.
            </p>
            
            <Button
              size="lg"
              className="bg-white text-blue-600 hover:bg-gray-100 font-bold py-7 px-10 rounded-full shadow-lg hover:shadow-xl transition-all transform hover:scale-105 text-lg border-none"
              onClick={() => {
                if (psbLink) window.open(psbLink, '_blank');
                else toast({ title: "Info", description: "Link pendaftaran belum tersedia." });
              }}
            >
              Daftar Sekarang
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default PendidikanPage;