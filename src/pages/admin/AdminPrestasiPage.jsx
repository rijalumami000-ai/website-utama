import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { Plus, Trash2, Pencil, Loader2, Upload, Trophy } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useImageUpload } from '@/hooks/useImageUpload';

const AdminPrestasiPage = () => {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({ 
    judul: '', 
    deskripsi: '', 
    kategori: '', 
    tanggal: '',
    gambar: '' 
  });
  const { toast } = useToast();
  const { uploadImage, uploading } = useImageUpload();

  const fetch = async () => {
    try {
      const { data, error } = await supabase.from('prestasi').select('*').order('tanggal', { ascending: false });
      if (error) throw error;
      setItems(data || []);
    } catch (err) {
      console.error('Error fetching prestasi:', err);
      toast({ variant: 'destructive', description: 'Gagal memuat data prestasi' });
    }
  };

  useEffect(() => { fetch(); }, []);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = await uploadImage(file, 'prestasi');
      if (url) {
        setFormData(prev => ({ ...prev, gambar: url }));
      }
    }
  };

  const handleEdit = (item) => {
    setEditing(item);
    setFormData({
      judul: item.judul,
      deskripsi: item.deskripsi || '',
      kategori: item.kategori || '',
      tanggal: item.tanggal || '',
      gambar: item.gambar || ''
    });
    setOpen(true);
  };

  const handleOpenChange = (val) => {
    setOpen(val);
    if (!val) {
      setEditing(null);
      setFormData({ judul: '', deskripsi: '', kategori: '', tanggal: '', gambar: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!formData.judul) throw new Error('Judul prestasi wajib diisi');
      
      const payload = {
        judul: formData.judul,
        deskripsi: formData.deskripsi,
        kategori: formData.kategori,
        tanggal: formData.tanggal || null,
        gambar: formData.gambar
      };

      if (editing) {
        const { error } = await supabase.from('prestasi').update(payload).eq('id', editing.id);
        if (error) throw error;
        toast({ title: 'Berhasil memperbarui prestasi' });
      } else {
        const { error } = await supabase.from('prestasi').insert(payload);
        if (error) throw error;
        toast({ title: 'Berhasil menambahkan prestasi' });
      }
      
      handleOpenChange(false);
      fetch();
    } catch (err) {
      toast({ variant: 'destructive', description: err.message });
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Hapus prestasi ini?')) {
      await supabase.from('prestasi').delete().eq('id', id);
      fetch();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold flex items-center gap-2">
            <Trophy className="text-yellow-500" />
            Manajemen Prestasi
        </h1>
        <Button onClick={() => setOpen(true)}><Plus className="mr-2 h-4 w-4" /> Tambah Prestasi</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map(item => (
          <div key={item.id} className="bg-white p-4 rounded-xl shadow border group flex flex-col h-full">
            <div className="h-48 bg-gray-100 rounded-lg mb-4 overflow-hidden relative">
              {item.gambar ? (
                  <img src={item.gambar} alt={item.judul} className="w-full h-full object-cover" />
              ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <Trophy className="w-12 h-12" />
                  </div>
              )}
              <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 p-1 rounded backdrop-blur-sm">
                <Button size="icon" variant="ghost" className="h-8 w-8 hover:bg-white" onClick={() => handleEdit(item)}>
                    <Pencil className="h-4 w-4 text-blue-600" />
                </Button>
                <Button size="icon" variant="ghost" className="h-8 w-8 hover:bg-white" onClick={() => handleDelete(item.id)}>
                    <Trash2 className="h-4 w-4 text-red-600" />
                </Button>
              </div>
            </div>
            <div className="flex items-start justify-between mb-2">
                <span className="text-xs font-semibold px-2 py-1 bg-blue-50 text-blue-700 rounded-full">{item.kategori || 'Umum'}</span>
                <span className="text-xs text-gray-500">{item.tanggal}</span>
            </div>
            <h3 className="font-bold text-lg mb-2">{item.judul}</h3>
            <p className="text-sm text-gray-500 line-clamp-3">{item.deskripsi}</p>
          </div>
        ))}
        
        {items.length === 0 && (
            <div className="col-span-full text-center py-12 text-gray-500 bg-white rounded-lg border border-dashed">
                Belum ada data prestasi.
            </div>
        )}
      </div>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="max-w-lg">
          <form onSubmit={handleSubmit} className="space-y-4">
            <h2 className="text-lg font-bold mb-4">{editing ? 'Edit Prestasi' : 'Tambah Prestasi'}</h2>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Judul Prestasi</label>
              <Input 
                placeholder="Contoh: Juara 1 Lomba Pidato Nasional" 
                value={formData.judul} 
                onChange={e => setFormData({...formData, judul: e.target.value})} 
                required 
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label className="text-sm font-medium">Kategori</label>
                    <Input 
                        placeholder="Akademik / Non-Akademik" 
                        value={formData.kategori} 
                        onChange={e => setFormData({...formData, kategori: e.target.value})} 
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium">Tanggal</label>
                    <Input 
                        type="date"
                        value={formData.tanggal} 
                        onChange={e => setFormData({...formData, tanggal: e.target.value})} 
                    />
                </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Deskripsi</label>
              <Textarea 
                placeholder="Detail prestasi yang diraih..." 
                value={formData.deskripsi} 
                onChange={e => setFormData({...formData, deskripsi: e.target.value})} 
                rows={4}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Gambar / Sertifikat</label>
              <div className="flex items-center gap-4 border p-2 rounded-lg">
                {formData.gambar && (
                  <img src={formData.gambar} alt="Preview" className="w-16 h-16 rounded object-cover" />
                )}
                <label className="cursor-pointer bg-blue-50 hover:bg-blue-100 text-blue-600 px-4 py-2 rounded-md flex items-center gap-2 transition-colors flex-1 justify-center">
                  {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  <span>{uploading ? 'Mengupload...' : (formData.gambar ? 'Ganti Gambar' : 'Upload Gambar')}</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" disabled={uploading} />
                </label>
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={uploading}>
              {uploading ? 'Menyimpan...' : 'Simpan Prestasi'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminPrestasiPage;