import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '@/lib/customSupabaseClient';
import { Loader2 } from 'lucide-react';
import Breadcrumb from '@/components/Breadcrumb';
import CarouselComponent from '@/components/CarouselComponent';

const FasilitasDetailPage = () => {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase.from('fasilitas').select('*').eq('id', id).maybeSingle();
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
        <Breadcrumb items={[{ label: 'Fasilitas', href: '/fasilitas' }, { label: item.nama, href: null }]} />
        
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden p-6 md:p-8 space-y-8">
           <h1 className="text-3xl font-bold text-gray-900">{item.nama}</h1>
           
           {item.images && item.images.length > 0 && (
             <div className="rounded-xl overflow-hidden shadow-sm">
                <CarouselComponent 
                  items={item.images} 
                  renderItem={(img) => <img src={img} alt="Fasilitas" className="w-full h-[400px] object-cover" />}
                />
             </div>
           )}

           <div className="prose prose-blue max-w-none text-gray-700">
             <p className="whitespace-pre-line">{item.deskripsi}</p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default FasilitasDetailPage;