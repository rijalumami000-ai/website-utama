import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, Upload, Loader2, FileImage as ImageIcon, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { useImageUpload } from '@/hooks/useImageUpload';

const AdminLembagaImagesPage = () => {
  const [loading, setLoading] = useState(true);
  const [images, setImages] = useState({
    mts: '',
    mai: '',
    diniyah: '',
    murottal: ''
  });
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();
  const { uploadImage, uploading } = useImageUpload();

  const lembagaTypes = [
    { id: 'mts', label: 'Madrasah Tsanawiyah (MTs)' },
    { id: 'mai', label: 'Madrasah Aliyah (MAI)' },
    { id: 'diniyah', label: 'Madrasah Diniyah' },
    { id: 'murottal', label: 'Pendidikan Murottal Qur\'an' }
  ];

  useEffect(() => {
    fetchImages();
  }, []);

  const fetchImages = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('lembaga_images')
        .select('*');

      if (error) throw error;

      if (data) {
        const newImages = { ...images };
        data.forEach(item => {
          if (newImages.hasOwnProperty(item.lembaga_type)) {
            newImages[item.lembaga_type] = item.image_url;
          }
        });
        setImages(newImages);
      }
    } catch (error) {
      console.error('Error fetching images:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Gagal memuat gambar lembaga'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (type, e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast({
        variant: 'destructive',
        title: 'Format Salah',
        description: 'Hanya file JPG, PNG, dan WEBP yang diperbolehkan.'
      });
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        variant: 'destructive',
        title: 'Ukuran Terlalu Besar',
        description: 'Maksimal ukuran file adalah 5MB.'
      });
      return;
    }

    const url = await uploadImage(file, 'lembaga-covers');
    if (url) {
      setImages(prev => ({ ...prev, [type]: url }));
    }
  };

  const handleSave = async (type) => {
    try {
      setSaving(true);
      const { error } = await supabase
        .from('lembaga_images')
        .upsert({ 
          lembaga_type: type, 
          image_url: images[type],
          updated_at: new Date().toISOString()
        }, { onConflict: 'lembaga_type' });

      if (error) throw error;

      toast({
        title: 'Berhasil',
        description: `Gambar ${type.toUpperCase()} berhasil disimpan.`
      });
    } catch (error) {
      console.error('Error saving:', error);
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat menyimpan data.'
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gambar Kartu Lembaga</h1>
          <p className="text-gray-500">Atur gambar cover untuk setiap lembaga pendidikan</p>
        </div>
        <Button variant="outline" onClick={fetchImages} disabled={loading}>
          <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {lembagaTypes.map((type) => (
          <motion.div
            key={type.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col"
          >
            <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
              <h3 className="font-semibold text-gray-800">{type.label}</h3>
              <span className="text-xs font-mono text-gray-400 uppercase bg-gray-200 px-2 py-1 rounded">
                {type.id}
              </span>
            </div>

            <div className="p-6 space-y-4 flex-grow flex flex-col">
              <div className="relative w-full aspect-video bg-gray-100 rounded-lg overflow-hidden border-2 border-dashed border-gray-300 group hover:border-blue-400 transition-colors">
                {images[type.id] ? (
                  <img 
                    src={images[type.id]} 
                    alt={type.label} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400">
                    <ImageIcon className="w-12 h-12 mb-2 opacity-50" />
                    <span className="text-sm">Belum ada gambar</span>
                  </div>
                )}
                
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <label className="cursor-pointer">
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(type.id, e)}
                      disabled={uploading}
                    />
                    <div className="bg-white text-gray-900 px-4 py-2 rounded-full font-medium text-sm flex items-center hover:bg-blue-50 transition-colors">
                      <Upload className="w-4 h-4 mr-2" />
                      {uploading ? 'Mengupload...' : 'Ganti Gambar'}
                    </div>
                  </label>
                </div>
              </div>

              <div className="flex justify-end pt-4 mt-auto">
                <Button 
                  onClick={() => handleSave(type.id)}
                  disabled={saving || uploading}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {saving ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4 mr-2" />
                  )}
                  Simpan Perubahan
                </Button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default AdminLembagaImagesPage;