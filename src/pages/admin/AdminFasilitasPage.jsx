import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { Plus, Trash2, Pencil, Loader2, Upload, FileImage as ImageIcon, Save } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useImageUpload } from '@/hooks/useImageUpload';

const AdminFasilitasPage = () => {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({ nama: '', deskripsi: '', images: [''] });
  const [pageSettings, setPageSettings] = useState({ title: '', hero_image_url: '' });
  const { toast } = useToast();
  const { uploadImage, uploading } = useImageUpload();
  const [pageSettingsLoading, setPageSettingsLoading] = useState(false);

  const fetch = async () => {
    try {
        const { data, error } = await supabase.from('fasilitas').select('*');
        if (error) throw error;
        setItems(data || []);
        
        // Fetch Page Settings from metadata table
        // Use maybeSingle() to handle 0 rows gracefully
        const { data: meta, error: metaError } = await supabase
            .from('page_metadata')
            .select('*')
            .eq('page_name', 'fasilitas')
            .maybeSingle();
            
        if (metaError) {
            console.error('Error fetching metadata:', metaError);
        }

        if (meta) {
            setPageSettings({ title: meta.title || '', hero_image_url: meta.hero_image_url || '' });
        }
    } catch (err) {
        console.error('Error fetching data:', err);
        toast({ variant: 'destructive', description: 'Gagal memuat data' });
    }
  };

  useEffect(() => { fetch(); }, []);

  const handlePageSettingsSave = async (e) => {
    e.preventDefault();
    setPageSettingsLoading(true);
    try {
        const { error } = await supabase.from('page_metadata').upsert({
            page_name: 'fasilitas',
            title: pageSettings.title,
            hero_image_url: pageSettings.hero_image_url
        }, { onConflict: 'page_name' });

        if (error) throw error;
        toast({ title: 'Pengaturan halaman berhasil disimpan' });
    } catch (err) {
        toast({ variant: 'destructive', description: err.message });
    } finally {
        setPageSettingsLoading(false);
    }
  };

  const handleHeroUpload = async (e) => {
      const file = e.target.files?.[0];
      if (file) {
          const url = await uploadImage(file, 'headers');
          if (url) setPageSettings(prev => ({ ...prev, hero_image_url: url }));
      }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData, images: formData.images.filter(i => i) };
      if (editing) await supabase.from('fasilitas').update(payload).eq('id', editing.id);
      else await supabase.from('fasilitas').insert(payload);
      setOpen(false);
      fetch();
      toast({ title: 'Berhasil' });
    } catch (err) {
      toast({ variant: 'destructive', description: err.message });
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Hapus?')) {
      await supabase.from('fasilitas').delete().eq('id', id);
      fetch();
    }
  };

  const handleItemImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
        const url = await uploadImage(file, 'fasilitas');
        if (url) setFormData(prev => ({ ...prev, images: [url] }));
    }
  }

  return (
    <div className="space-y-8">
      {/* Page Settings Section */}
      <div className="bg-white p-6 rounded-xl shadow border">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-blue-600" />
              Pengaturan Halaman Utama Fasilitas
          </h2>
          <form onSubmit={handlePageSettingsSave} className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                  <div>
                      <label className="block text-sm font-medium mb-1">Judul Halaman</label>
                      <Input 
                          value={pageSettings.title || ''} 
                          onChange={e => setPageSettings(prev => ({...prev, title: e.target.value}))} 
                          placeholder="Contoh: Fasilitas Pesantren"
                      />
                  </div>
                  <div>
                      <label className="block text-sm font-medium mb-1">Gambar Hero / Cover</label>
                      <div className="flex gap-2">
                          <Input 
                              value={pageSettings.hero_image_url || ''} 
                              readOnly
                              placeholder="URL Gambar"
                              className="bg-gray-50"
                          />
                          <label className="cursor-pointer bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition flex items-center gap-2">
                              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                              <input type="file" className="hidden" accept="image/*" onChange={handleHeroUpload} disabled={uploading} />
                          </label>
                      </div>
                  </div>
                  <Button type="submit" disabled={pageSettingsLoading || uploading}>
                      {pageSettingsLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                      Simpan Pengaturan
                  </Button>
              </div>
              <div className="relative h-48 md:h-full bg-gray-100 rounded-lg overflow-hidden border-2 border-dashed border-gray-300 flex items-center justify-center">
                  {pageSettings.hero_image_url ? (
                      <img src={pageSettings.hero_image_url} alt="Hero Preview" className="w-full h-full object-cover" />
                  ) : (
                      <span className="text-gray-400">Preview Gambar Hero</span>
                  )}
              </div>
          </form>
      </div>

      <div className="border-t pt-8">
        <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold">Daftar Fasilitas</h1>
            <Button onClick={() => { setEditing(null); setFormData({nama:'', deskripsi:'', images:['']}); setOpen(true); }}><Plus className="mr-2 h-4 w-4" /> Tambah Fasilitas</Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map(item => (
            <div key={item.id} className="bg-white p-4 rounded-xl shadow border">
                <div className="h-40 bg-gray-100 rounded-lg mb-4 overflow-hidden">
                    <img src={item.images?.[0]} alt={item.nama} className="w-full h-full object-cover" />
                </div>
                <h3 className="font-bold text-lg">{item.nama}</h3>
                <p className="text-gray-500 text-sm mb-4 line-clamp-2">{item.deskripsi}</p>
                <div className="flex justify-end gap-2">
                <Button size="sm" variant="outline" onClick={() => { setEditing(item); setFormData({...item, images: item.images || ['']}); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                <Button size="sm" variant="destructive" onClick={() => handleDelete(item.id)}><Trash2 className="h-4 w-4" /></Button>
                </div>
            </div>
            ))}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <h3 className="font-bold text-lg mb-4">{editing ? 'Edit Fasilitas' : 'Tambah Fasilitas'}</h3>
            <Input placeholder="Nama Fasilitas" value={formData.nama} onChange={e => setFormData({...formData, nama: e.target.value})} required />
            <Textarea placeholder="Deskripsi" value={formData.deskripsi} onChange={e => setFormData({...formData, deskripsi: e.target.value})} required />
            
            <div className="space-y-2">
                <label className="text-sm font-medium">Gambar Utama</label>
                <div className="flex items-center gap-2">
                    {formData.images[0] && <img src={formData.images[0]} alt="Preview" className="w-12 h-12 rounded object-cover" />}
                    <label className="cursor-pointer bg-gray-100 px-3 py-2 rounded border hover:bg-gray-200 transition text-sm flex items-center gap-2">
                        {uploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
                        Upload
                        <input type="file" className="hidden" accept="image/*" onChange={handleItemImageUpload} disabled={uploading} />
                    </label>
                </div>
            </div>

            <Button type="submit" className="w-full" disabled={uploading}>Simpan</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminFasilitasPage;