import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { Plus, Trash2, Pencil, Upload, Loader2, Image as ImageIcon } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useImageUpload } from '@/hooks/useImageUpload';

const AdminGaleriPage = () => {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({ judul: '', images: [] });
  const [previewImage, setPreviewImage] = useState('');
  const { toast } = useToast();
  const { uploadImage, uploading } = useImageUpload();

  const fetch = async () => {
    try {
      const { data, error } = await supabase.from('galeri').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      setItems(data || []);
    } catch (err) {
      console.error('Error fetching galeri:', err);
      toast({ variant: 'destructive', description: 'Gagal memuat data galeri' });
    }
  };

  useEffect(() => { fetch(); }, []);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
        if (!file.type.startsWith('image/')) {
            toast({ variant: 'destructive', description: 'File harus berupa gambar.' });
            return;
        }
        const url = await uploadImage(file, 'galeri');
        if (url) setPreviewImage(url);
    }
  };

  const handleEdit = (item) => {
    setEditing(item);
    const existingImage = Array.isArray(item.images) ? item.images[0] : item.images;
    setFormData({
        judul: item.judul || '',
        images: item.images
    });
    setPreviewImage(existingImage || '');
    setOpen(true);
  };

  const handleOpenChange = (val) => {
    setOpen(val);
    if (!val) {
        setEditing(null);
        setFormData({ judul: '', images: [] });
        setPreviewImage('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!previewImage) throw new Error("Mohon upload gambar terlebih dahulu");
      
      const payload = {
          judul: formData.judul,
          images: [previewImage] // Assuming single image for now per item in this simplified flow
      };

      if (editing) {
          const { error } = await supabase.from('galeri').update(payload).eq('id', editing.id);
          if (error) throw error;
          toast({ title: 'Berhasil memperbarui foto' });
      } else {
          const { error } = await supabase.from('galeri').insert(payload);
          if (error) throw error;
          toast({ title: 'Berhasil menambahkan foto' });
      }

      handleOpenChange(false);
      fetch();
    } catch (err) {
      toast({ variant: 'destructive', description: err.message });
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Hapus foto ini?')) {
      await supabase.from('galeri').delete().eq('id', id);
      fetch();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Manajemen Galeri</h1>
        <Button onClick={() => setOpen(true)}><Plus className="mr-2 h-4 w-4" /> Tambah Foto</Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {items.map(item => (
          <div key={item.id} className="relative group rounded-lg overflow-hidden shadow-md aspect-square bg-gray-100">
            <img 
                src={Array.isArray(item.images) ? item.images[0] : item.images} 
                alt={item.judul} 
                className="w-full h-full object-cover" 
            />
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white p-4">
              <p className="font-bold mb-4 text-center line-clamp-2 text-sm">{item.judul}</p>
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" onClick={() => handleEdit(item)}>
                    <Pencil className="h-4 w-4" />
                </Button>
                <Button size="sm" variant="destructive" onClick={() => handleDelete(item.id)}>
                    <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <h2 className="text-lg font-bold mb-4">{editing ? 'Edit Foto' : 'Upload Foto Baru'}</h2>
            
            <div className="space-y-2">
                <label className="text-sm font-medium">Judul / Caption Foto</label>
                <Input 
                    placeholder="Contoh: Kegiatan Santri Mengaji" 
                    value={formData.judul} 
                    onChange={e => setFormData({...formData, judul: e.target.value})} 
                    required 
                />
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium">File Foto</label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:bg-gray-50 transition-colors">
                    {previewImage ? (
                        <div className="relative">
                            <img src={previewImage} alt="Preview" className="max-h-48 mx-auto rounded" />
                            <button 
                                type="button"
                                onClick={() => setPreviewImage('')}
                                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    ) : (
                        <label className="cursor-pointer block">
                            {uploading ? (
                                <div className="flex flex-col items-center text-gray-500">
                                    <Loader2 className="w-8 h-8 animate-spin mb-2" />
                                    <span>Mengupload...</span>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center text-gray-500">
                                    <ImageIcon className="w-8 h-8 mb-2" />
                                    <span className="text-sm">Klik untuk upload gambar</span>
                                    <span className="text-xs mt-1 text-gray-400">JPG, PNG max 5MB</span>
                                </div>
                            )}
                            <input 
                                type="file" 
                                className="hidden" 
                                accept="image/*" 
                                onChange={handleImageUpload} 
                                disabled={uploading} 
                            />
                        </label>
                    )}
                </div>
            </div>

            <Button type="submit" className="w-full" disabled={uploading || !previewImage}>
                Simpan Foto
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminGaleriPage;