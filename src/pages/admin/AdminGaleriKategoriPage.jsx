import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Plus, Edit, Trash2, FileImage as FolderImage, Image as ImageIcon } from 'lucide-react';
import { useImageUpload } from '@/hooks/useImageUpload';

const AdminGaleriKategoriPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ id: null, nama: '', deskripsi: '', thumbnail: '' });
  const { toast } = useToast();
  const { uploadImage, uploading } = useImageUpload();

  const fetchCategories = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('galeri_kategori').select('*').order('created_at', { ascending: false });
    if (!error) setCategories(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchCategories(); }, []);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const url = await uploadImage(file, 'galeri_kategori');
      if (url) setFormData(prev => ({ ...prev, thumbnail: url }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.nama.trim()) {
      toast({ variant: 'destructive', title: 'Error', description: 'Nama kategori wajib diisi' });
      return;
    }

    const payload = {
      nama: formData.nama,
      deskripsi: formData.deskripsi,
      thumbnail: formData.thumbnail,
      updated_at: new Date().toISOString()
    };

    if (isEditing && formData.id) {
      const { error } = await supabase.from('galeri_kategori').update(payload).eq('id', formData.id);
      if (error) toast({ variant: 'destructive', title: 'Gagal', description: error.message });
      else toast({ title: 'Berhasil', description: 'Kategori diperbarui.' });
    } else {
      const { error } = await supabase.from('galeri_kategori').insert([payload]);
      if (error) toast({ variant: 'destructive', title: 'Gagal', description: error.message });
      else toast({ title: 'Berhasil', description: 'Kategori ditambahkan.' });
    }
    
    setFormData({ id: null, nama: '', deskripsi: '', thumbnail: '' });
    setIsEditing(false);
    fetchCategories();
  };

  const handleDelete = async (id) => {
    if (window.confirm('Yakin ingin menghapus kategori ini? Semua foto di dalamnya akan terhapus.')) {
      const { error } = await supabase.from('galeri_kategori').delete().eq('id', id);
      if (error) toast({ variant: 'destructive', title: 'Gagal', description: error.message });
      else {
        toast({ title: 'Berhasil', description: 'Kategori dihapus.' });
        fetchCategories();
      }
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold flex items-center gap-2"><FolderImage className="text-blue-600"/> Manajemen Kategori Galeri</h1>
        {!isEditing && (
          <Button onClick={() => { setIsEditing(true); setFormData({id:null, nama:'', deskripsi:'', thumbnail:''}); }}>
            <Plus className="w-4 h-4 mr-2" /> Tambah Kategori
          </Button>
        )}
      </div>

      {isEditing && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-lg font-bold mb-4">{formData.id ? 'Edit Kategori' : 'Tambah Kategori'}</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nama Kategori</label>
              <Input value={formData.nama} onChange={e => setFormData({...formData, nama: e.target.value})} placeholder="Contoh: Kegiatan Belajar" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi Singkat</label>
              <Textarea value={formData.deskripsi} onChange={e => setFormData({...formData, deskripsi: e.target.value})} placeholder="Opsional..." rows={3}/>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Thumbnail Cover</label>
              <div className="flex items-center gap-4">
                <div className="w-24 h-24 bg-gray-100 rounded-lg border overflow-hidden flex items-center justify-center">
                  {formData.thumbnail ? <img src={formData.thumbnail} alt="thumb" className="w-full h-full object-cover"/> : <ImageIcon className="text-gray-400"/>}
                </div>
                <label className="cursor-pointer bg-blue-50 text-blue-600 px-4 py-2 rounded-md hover:bg-blue-100 transition-colors text-sm font-medium">
                  {uploading ? 'Mengunggah...' : 'Upload Thumbnail'}
                  <input type="file" className="hidden" accept="image/*" onChange={handleUpload} disabled={uploading}/>
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => {setIsEditing(false); setFormData({id:null, nama:'', deskripsi:'', thumbnail:''})}}>Batal</Button>
              <Button type="submit" disabled={uploading}>Simpan</Button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {loading ? <div className="p-8 text-center"><Loader2 className="animate-spin mx-auto text-blue-600 w-8 h-8"/></div> : 
         categories.length === 0 ? <div className="p-8 text-center text-gray-500">Belum ada kategori.</div> : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b">
                  <th className="p-4 font-semibold text-gray-700">Thumbnail</th>
                  <th className="p-4 font-semibold text-gray-700">Nama Kategori</th>
                  <th className="p-4 font-semibold text-gray-700">Deskripsi</th>
                  <th className="p-4 font-semibold text-gray-700 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {categories.map(cat => (
                  <tr key={cat.id} className="border-b hover:bg-gray-50/50">
                    <td className="p-4">
                      <div className="w-16 h-12 bg-gray-100 rounded overflow-hidden flex items-center justify-center">
                        {cat.thumbnail ? <img src={cat.thumbnail} className="w-full h-full object-cover" alt="t"/> : <ImageIcon className="w-5 h-5 text-gray-400"/>}
                      </div>
                    </td>
                    <td className="p-4 font-medium text-gray-900">{cat.nama}</td>
                    <td className="p-4 text-sm text-gray-500 max-w-xs truncate">{cat.deskripsi || '-'}</td>
                    <td className="p-4 text-right">
                      <Button variant="ghost" size="sm" onClick={() => { setFormData(cat); setIsEditing(true); }} className="text-blue-600 mr-2"><Edit className="w-4 h-4"/></Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(cat.id)} className="text-red-600"><Trash2 className="w-4 h-4"/></Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminGaleriKategoriPage;