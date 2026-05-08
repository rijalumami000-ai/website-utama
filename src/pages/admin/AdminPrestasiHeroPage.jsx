import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Upload, Save, FileImage as ImageIcon } from 'lucide-react';
import { useImageUpload } from '@/hooks/useImageUpload';

const AdminPrestasiHeroPage = () => {
  const [pageSettings, setPageSettings] = useState({ title: '', hero_image_url: '' });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { uploadImage, uploading } = useImageUpload();

  useEffect(() => {
    const fetch = async () => {
        try {
            // Use maybeSingle() to avoid errors if no row exists yet
            const { data, error } = await supabase
                .from('page_metadata')
                .select('*')
                .eq('page_name', 'prestasi')
                .maybeSingle();
            
            if (error) {
                console.error('Error fetching metadata:', error);
                toast({ variant: 'destructive', title: 'Gagal memuat data', description: error.message });
                return;
            }

            if (data) {
                setPageSettings({ title: data.title || '', hero_image_url: data.hero_image_url || '' });
            }
        } catch (err) {
            console.error('Unexpected error:', err);
        }
    };
    fetch();
  }, [toast]);

  const handleHeroUpload = async (e) => {
      const file = e.target.files?.[0];
      if (file) {
          const url = await uploadImage(file, 'headers');
          if (url) setPageSettings(prev => ({ ...prev, hero_image_url: url }));
      }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
        const { error } = await supabase.from('page_metadata').upsert({
            page_name: 'prestasi',
            title: pageSettings.title,
            hero_image_url: pageSettings.hero_image_url
        }, { onConflict: 'page_name' });

        if (error) throw error;
        toast({ title: 'Pengaturan halaman berhasil disimpan' });
    } catch (err) {
        toast({ variant: 'destructive', description: err.message });
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Pengaturan Halaman Prestasi</h1>
      
      <div className="bg-white p-6 rounded-xl shadow border">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-blue-600" />
              Hero Section (Bagian Atas)
          </h2>
          <form onSubmit={handleSave} className="grid md:grid-cols-2 gap-8">
              <div className="space-y-6">
                  <div>
                      <label className="block text-sm font-medium mb-2">Judul Halaman</label>
                      <Input 
                          value={pageSettings.title || ''} 
                          onChange={e => setPageSettings(prev => ({...prev, title: e.target.value}))} 
                          placeholder="Contoh: Prestasi Santri"
                      />
                  </div>
                  <div>
                      <label className="block text-sm font-medium mb-2">Gambar Background</label>
                      <div className="flex gap-2">
                          <Input 
                              value={pageSettings.hero_image_url || ''} 
                              readOnly
                              placeholder="URL Gambar"
                              className="bg-gray-50"
                          />
                          <label className="cursor-pointer bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition flex items-center gap-2 shrink-0">
                              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                              <input type="file" className="hidden" accept="image/*" onChange={handleHeroUpload} disabled={uploading} />
                          </label>
                      </div>
                  </div>
                  <Button type="submit" disabled={loading || uploading} className="w-full">
                      {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                      Simpan Perubahan
                  </Button>
              </div>
              
              <div className="space-y-2">
                  <label className="block text-sm font-medium">Preview</label>
                  <div className="relative h-64 bg-gray-100 rounded-lg overflow-hidden border-2 border-dashed border-gray-300 flex items-center justify-center group">
                      {pageSettings.hero_image_url ? (
                          <>
                            <img src={pageSettings.hero_image_url} alt="Hero Preview" className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/40 flex items-end p-6">
                                <h1 className="text-2xl font-bold text-white">{pageSettings.title || 'Judul Halaman'}</h1>
                            </div>
                          </>
                      ) : (
                          <div className="text-center text-gray-400">
                              <ImageIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
                              <span>Belum ada gambar</span>
                          </div>
                      )}
                  </div>
              </div>
          </form>
      </div>
    </div>
  );
};

export default AdminPrestasiHeroPage;