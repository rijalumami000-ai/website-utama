import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/lib/customSupabaseClient';
import { Loader2, Calendar, Phone } from 'lucide-react';
import Breadcrumb from '@/components/Breadcrumb';

const PengasuhDetailPage = () => {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase.from('pengasuh').select('*').eq('id', id).maybeSingle();
      setItem(data);
      setLoading(false);
    };
    fetch();
  }, [id]);

  if (loading) return <div className="min-h-screen pt-32 flex justify-center"><Loader2 className="animate-spin" /></div>;
  if (!item) return <div className="min-h-screen pt-32 text-center">Data tidak ditemukan</div>;

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-4xl">
        <Breadcrumb items={[{ label: 'Pengasuh', href: '/pengasuh' }, { label: item.nama, href: null }]} />
        
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden md:flex">
          <div className="md:w-1/3 h-96 md:h-auto relative">
            <img src={item.foto || "https://images.unsplash.com/photo-1633332755192-727a05c4013d"} alt={item.nama} className="w-full h-full object-cover" />
          </div>
          <div className="p-8 md:w-2/3">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">{item.nama}</h1>
            <div className="space-y-4 text-gray-600 mb-8">
               {item.tanggal_mulai && (
                 <div className="flex items-center gap-2">
                   <Calendar className="w-4 h-4 text-blue-600" />
                   <span>Mulai: {new Date(item.tanggal_mulai).toLocaleDateString('id-ID', {year: 'numeric', month: 'long'})}</span>
                 </div>
               )}
               {item.kontak && (
                 <div className="flex items-center gap-2">
                   <Phone className="w-4 h-4 text-blue-600" />
                   <span>{item.kontak}</span>
                 </div>
               )}
            </div>
            <div className="prose prose-blue">
              <h3 className="text-lg font-semibold text-gray-900">Biografi</h3>
              <p className="whitespace-pre-line">{item.bio}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PengasuhDetailPage;