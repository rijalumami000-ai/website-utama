import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { motion } from 'framer-motion';
import { Loader2, Target, CheckCircle2 } from 'lucide-react';
import Breadcrumb from '@/components/Breadcrumb';

const VisiMisiPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const { data: result } = await supabase.from('visi_misi').select('*');
      if (result && result.length > 0) {
        setData(result[0]);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  if (loading) return <div className="min-h-screen flex justify-center items-center"><Loader2 className="animate-spin text-blue-600" /></div>;

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16">
      <div className="container mx-auto px-4">
        <Breadcrumb items={[{ label: 'Visi & Misi', href: null }]} />
        
        {data ? (
          <div className="space-y-12">
            <motion.section 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl p-8 md:p-12 text-white shadow-xl text-center relative overflow-hidden"
            >
              <div className="relative z-10">
                <Target className="w-16 h-16 mx-auto mb-6 opacity-80" />
                <h2 className="text-3xl font-bold mb-4">Visi Kami</h2>
                <p className="text-xl md:text-2xl leading-relaxed font-light">{data.visi}</p>
              </div>
            </motion.section>

            <section>
              <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Misi Kami</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {Array.isArray(data.misi) && data.misi.map((m, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="bg-white p-6 rounded-xl shadow-md border-l-4 border-blue-500 flex items-start"
                  >
                    <CheckCircle2 className="w-6 h-6 text-blue-500 mr-4 flex-shrink-0 mt-1" />
                    <p className="text-gray-700 text-lg">{m}</p>
                  </motion.div>
                ))}
              </div>
            </section>
          </div>
        ) : (
          <div className="text-center py-20 text-gray-500">Data Visi Misi belum diinput.</div>
        )}
      </div>
    </div>
  );
};

export default VisiMisiPage;