import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, User, X } from 'lucide-react';
import Breadcrumb from '@/components/Breadcrumb';

const PengasuhPage = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPengasuh, setSelectedPengasuh] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      const { data } = await supabase.from('pengasuh').select('*').eq('status', 'Active');
      setItems(data || []);
      setLoading(false);
    };
    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16">
      <div className="container mx-auto px-4">
        <Breadcrumb items={[{ label: 'Pengasuh', href: null }]} />
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Dewan Pengasuh</h1>

        {loading ? (
          <div className="flex justify-center"><Loader2 className="animate-spin" /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {items.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.1 }}
              >
                <div 
                  onClick={() => setSelectedPengasuh(item)}
                  className="block bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all hover:-translate-y-2 cursor-pointer h-full flex flex-col"
                >
                  <div className="aspect-[3/4] bg-gray-100 relative overflow-hidden">
                    {item.foto ? (
                      <img 
                        src={item.foto} 
                        alt={item.nama} 
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <div className={`w-full h-full items-center justify-center text-gray-400 bg-gray-100 ${item.foto ? 'hidden' : 'flex'}`}>
                      <User className="w-20 h-20" />
                    </div>
                  </div>
                  <div className="p-6 flex-grow">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{item.nama}</h3>
                    <p className="text-gray-500 line-clamp-2">{item.bio}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        <AnimatePresence>
          {selectedPengasuh && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] bg-black/80 flex items-center justify-center p-4 md:p-8 backdrop-blur-sm"
              onClick={() => setSelectedPengasuh(null)}
            >
              <motion.div 
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto flex flex-col md:flex-row relative"
                onClick={e => e.stopPropagation()}
              >
                <button 
                  onClick={() => setSelectedPengasuh(null)}
                  className="absolute top-4 right-4 text-gray-500 hover:text-gray-900 transition-colors z-10 bg-white/80 rounded-full p-1 md:bg-transparent"
                >
                  <X className="w-6 h-6" />
                </button>
                
                <div className="w-full md:w-1/2 bg-gray-100 relative min-h-[300px] md:min-h-[500px]">
                   {selectedPengasuh.foto ? (
                      <img 
                        src={selectedPengasuh.foto} 
                        alt={selectedPengasuh.nama} 
                        className="absolute inset-0 w-full h-full object-cover"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <div className={`absolute inset-0 items-center justify-center text-gray-400 bg-gray-100 ${selectedPengasuh.foto ? 'hidden' : 'flex'}`}>
                      <User className="w-32 h-32" />
                    </div>
                </div>
                <div className="w-full md:w-1/2 p-6 md:p-10 flex flex-col">
                   <h2 className="text-3xl font-bold text-gray-900 mb-4">{selectedPengasuh.nama}</h2>
                   {selectedPengasuh.tanggal_mulai && (
                     <p className="text-sm text-blue-600 font-medium mb-6">Mulai Mengabdi: {new Date(selectedPengasuh.tanggal_mulai).toLocaleDateString('id-ID')}</p>
                   )}
                   <div className="prose max-w-none text-gray-600 flex-grow whitespace-pre-wrap">
                     {selectedPengasuh.bio || 'Belum ada biografi detail.'}
                   </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default PengasuhPage;