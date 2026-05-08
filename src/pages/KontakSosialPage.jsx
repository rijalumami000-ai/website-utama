import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { motion } from 'framer-motion';
import { Loader2, Mail, MapPin, Facebook, Instagram, Youtube, MessageCircle, Music } from 'lucide-react';
import Breadcrumb from '@/components/Breadcrumb';

const KontakSosialPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase.from('kontak_sosial').select('*');
      if (data && data.length > 0) {
        setData(data[0]);
      }
      setLoading(false);
    };
    fetch();
  }, []);

  if (loading) return <div className="min-h-screen flex justify-center items-center"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16">
      <div className="container mx-auto px-4">
        <Breadcrumb items={[{ label: 'Kontak & Sosial Media', href: null }]} />
        
        {data ? (
          <div className="space-y-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
                {/* WhatsApp Card */}
                <motion.a 
                  href={`https://wa.me/${data.whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="group block bg-green-500 rounded-2xl p-8 text-white shadow-lg hover:shadow-2xl hover:scale-105 transition-all cursor-pointer relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                      <MessageCircle className="w-32 h-32" />
                  </div>
                  <MessageCircle className="w-12 h-12 mb-6" />
                  <h3 className="font-bold text-2xl mb-2">WhatsApp</h3>
                  <p className="font-medium text-lg opacity-90">{data.whatsapp}</p>
                  <span className="inline-block mt-6 px-4 py-2 bg-white/20 rounded-full text-sm font-semibold group-hover:bg-white/30 transition-colors">
                      Chat Sekarang →
                  </span>
                </motion.a>

                {/* Email Card */}
                <motion.a 
                  href={`mailto:${data.email}`}
                  target="_blank"
                  rel="noreferrer"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="group block bg-red-500 rounded-2xl p-8 text-white shadow-lg hover:shadow-2xl hover:scale-105 transition-all cursor-pointer relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                      <Mail className="w-32 h-32" />
                  </div>
                  <Mail className="w-12 h-12 mb-6" />
                  <h3 className="font-bold text-2xl mb-2">Email</h3>
                  <p className="font-medium text-lg opacity-90 truncate">{data.email}</p>
                  <span className="inline-block mt-6 px-4 py-2 bg-white/20 rounded-full text-sm font-semibold group-hover:bg-white/30 transition-colors">
                      Kirim Email →
                  </span>
                </motion.a>

                {/* Alamat / Maps Card */}
                <motion.a 
                  href={data.google_maps_link}
                  target="_blank"
                  rel="noreferrer"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className={`group block bg-orange-500 rounded-2xl p-8 text-white shadow-lg hover:shadow-2xl hover:scale-105 transition-all relative overflow-hidden ${data.google_maps_link ? 'cursor-pointer' : 'cursor-default'}`}
                >
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                      <MapPin className="w-32 h-32" />
                  </div>
                  <MapPin className="w-12 h-12 mb-6" />
                  <h3 className="font-bold text-2xl mb-2">Alamat</h3>
                  <p className="font-medium text-lg opacity-90 leading-relaxed line-clamp-3">{data.alamat}</p>
                  {data.google_maps_link && (
                      <span className="inline-block mt-6 px-4 py-2 bg-white/20 rounded-full text-sm font-semibold group-hover:bg-white/30 transition-colors">
                          Buka Google Maps →
                      </span>
                  )}
                </motion.a>
            </div>

            <h2 className="text-3xl font-bold text-gray-900 mt-16 mb-8 text-center">Ikuti Kami di Media Sosial</h2>
            <div className="flex flex-wrap gap-6 justify-center">
              {[
                { icon: Facebook, link: data.facebook, color: 'text-blue-600 bg-blue-50 hover:bg-blue-100', label: 'Facebook' },
                { icon: Instagram, link: data.instagram, color: 'text-pink-600 bg-pink-50 hover:bg-pink-100', label: 'Instagram' },
                { icon: Youtube, link: data.youtube, color: 'text-red-600 bg-red-50 hover:bg-red-100', label: 'YouTube' },
                { icon: Music, link: data.tiktok, color: 'text-black bg-gray-100 hover:bg-gray-200', label: 'TikTok' }
              ].filter(s => s.link).map((social, idx) => (
                <motion.a
                  key={idx}
                  href={social.link}
                  target="_blank"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className={`flex items-center gap-3 px-8 py-4 rounded-full ${social.color} shadow-sm hover:shadow-md transition-all`}
                >
                  <social.icon className="w-6 h-6" />
                  <span className="font-semibold">{social.label}</span>
                </motion.a>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-20 text-gray-500">Data Kontak belum tersedia.</div>
        )}
      </div>
    </div>
  );
};

export default KontakSosialPage;