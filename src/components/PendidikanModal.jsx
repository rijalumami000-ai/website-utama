import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, BookOpen, GraduationCap, School, Book, FileText, ExternalLink, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';

const PendidikanModal = ({ isOpen, onClose }) => {
  const [brosurs, setBrosurs] = useState({});
  const [psbLink, setPsbLink] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen) {
      fetchData();
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen]);

  // Handle ESC key
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleEsc);
    }
    return () => {
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen, onClose]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const { data: brosurData } = await supabase.from('brosur').select('*');
      const brosurMap = {};
      brosurData?.forEach(b => {
        brosurMap[b.satuan_pendidikan] = b.file_url;
      });
      setBrosurs(brosurMap);

      const { data: psbData } = await supabase.from('tombol_psb').select('link_psb').single();
      if (psbData) setPsbLink(psbData.link_psb);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const educationUnits = [
    { title: "Madrasah Diniyah", description: "Pendidikan agama dasar fokus karakter.", icon: Book, color: "bg-emerald-100 text-emerald-600" },
    { title: "Murottal Qur'an", description: "Program khusus tahfidz dan tahsin.", icon: BookOpen, color: "bg-blue-100 text-blue-600" },
    { title: "Madrasah Tsanawiyah", description: "Pendidikan menengah pertama terpadu.", icon: School, color: "bg-orange-100 text-orange-600" },
    { title: "Madrasah Aliyah", description: "Pendidikan menengah atas persiapan kuliah.", icon: GraduationCap, color: "bg-purple-100 text-purple-600" }
  ];

  const handleBrosurClick = (unitName) => {
    const url = brosurs[unitName];
    if (url) window.open(url, '_blank');
    else toast({ title: "Info", description: "Brosur belum tersedia.", duration: 2000 });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 z-[60] backdrop-blur-sm"
          />
          
          <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center pointer-events-none p-0 sm:p-4">
            <motion.div
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="pointer-events-auto w-full sm:max-w-2xl bg-white sm:rounded-2xl rounded-t-2xl shadow-2xl flex flex-col h-[90vh] sm:h-auto sm:max-h-[90vh]"
            >
              <div className="flex items-center justify-between p-4 border-b shrink-0">
                <h2 className="text-xl font-bold text-gray-900">Pendidikan</h2>
                <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
                  <X className="w-6 h-6 text-gray-500" />
                </button>
              </div>

              <div className="overflow-y-auto p-4 flex-grow bg-gray-50">
                {loading ? (
                  <div className="flex justify-center py-10"><Loader2 className="animate-spin text-blue-600" /></div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                      {educationUnits.map((unit, idx) => (
                        <motion.div
                          key={unit.title}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.1 }}
                          className="bg-white p-4 rounded-xl shadow-sm border border-gray-100"
                        >
                          <div className="flex items-center gap-3 mb-3">
                            <div className={`p-2 rounded-lg ${unit.color}`}>
                              <unit.icon className="w-5 h-5" />
                            </div>
                            <h3 className="font-bold text-gray-800 text-sm">{unit.title}</h3>
                          </div>
                          <p className="text-xs text-gray-600 mb-4 line-clamp-2">{unit.description}</p>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="w-full text-xs h-8"
                            onClick={() => handleBrosurClick(unit.title)}
                          >
                            {brosurs[unit.title] ? "Lihat Brosur" : "Info Detail"}
                          </Button>
                        </motion.div>
                      ))}
                    </div>

                    <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-xl p-5 text-center text-white">
                      <h3 className="font-bold mb-2">Pendaftaran Santri Baru</h3>
                      <p className="text-xs text-blue-100 mb-4">Bergabunglah bersama kami untuk masa depan yang gemilang.</p>
                      <Button 
                        className="bg-emerald-500 hover:bg-emerald-600 text-white w-full shadow-lg"
                        onClick={() => psbLink ? window.open(psbLink, '_blank') : toast({title: "Info", description: "Link belum tersedia"})}
                      >
                        Daftar Sekarang
                      </Button>
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

export default PendidikanModal;