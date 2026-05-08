import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/lib/customSupabaseClient';
import { Loader2, ArrowLeft, Image as ImageIcon } from 'lucide-react';
import InfiniteCarousel from '@/components/InfiniteCarousel';

const GaleriHasilPage = () => {
  const { kategoriId } = useParams();
  const [kategori, setKategori] = useState(null);
  const [fotos, setFotos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data: catData } = await supabase
          .from('galeri_kategori')
          .select('*')
          .eq('id', kategoriId)
          .single();
        setKategori(catData);

        const { data: photoData } = await supabase
          .from('galeri_foto')
          .select('*')
          .eq('kategori_id', kategoriId)
          .order('urutan', { ascending: true })
          .order('created_at', { ascending: false });
        
        setFotos(photoData || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (kategoriId) fetch();
  }, [kategoriId]);

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-slate-50"><Loader2 className="animate-spin w-8 h-8 text-blue-600" /></div>;

  if (!kategori) return <div className="min-h-screen flex items-center justify-center bg-slate-50"><p>Kategori tidak ditemukan.</p></div>;

  const renderPhotoItem = (item) => (
    <div className="bg-white rounded-xl overflow-hidden shadow-md mx-1 group h-full flex flex-col">
      <div className="aspect-[4/3] overflow-hidden bg-gray-100">
        <img 
          src={item.foto_url} 
          alt={item.judul || 'Galeri Foto'} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
        />
      </div>
      {(item.judul || item.deskripsi) && (
        <div className="p-4 flex-grow bg-white">
          {item.judul && <h4 className="font-bold text-gray-900 mb-1">{item.judul}</h4>}
          {item.deskripsi && <p className="text-sm text-gray-500 line-clamp-2">{item.deskripsi}</p>}
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16">
      <div className="container mx-auto px-4">
        <div className="mb-6 flex items-center gap-2 text-sm text-gray-500">
          <Link to="/" className="hover:text-blue-600">Home</Link>
          <span>/</span>
          <Link to="/tentang/galeri" className="hover:text-blue-600">Galeri</Link>
          <span>/</span>
          <span className="text-gray-900 font-medium">{kategori.nama}</span>
        </div>

        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{kategori.nama}</h1>
            {kategori.deskripsi && <p className="text-gray-600">{kategori.deskripsi}</p>}
          </div>
          <Link to="/tentang/galeri" className="hidden md:flex items-center text-blue-600 hover:text-blue-800 font-medium bg-blue-50 px-4 py-2 rounded-lg transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" /> Kembali ke Kategori
          </Link>
        </div>

        {fotos.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
             <ImageIcon className="w-16 h-16 mx-auto text-gray-300 mb-4" />
             <p className="text-gray-500">Belum ada foto di kategori ini.</p>
          </div>
        ) : (
          <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100">
            <InfiniteCarousel 
              items={fotos} 
              renderItem={renderPhotoItem} 
              autoPlayInterval={6000}
              itemsPerSlideDesktop={3}
              itemsPerSlideTablet={2}
              itemsPerSlideMobile={1}
            />
          </div>
        )}

        <div className="mt-8 md:hidden">
          <Link to="/tentang/galeri" className="flex items-center justify-center text-blue-600 hover:text-blue-800 font-medium bg-blue-50 px-4 py-3 rounded-lg transition-colors w-full">
            <ArrowLeft className="w-4 h-4 mr-2" /> Kembali ke Kategori
          </Link>
        </div>
      </div>
    </div>
  );
};

export default GaleriHasilPage;