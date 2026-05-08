import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Plus, Edit, Trash2, ListOrdered } from 'lucide-react';
import { useImageUpload } from '@/hooks/useImageUpload';

const AdminBeritaKategoriPage = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentCategory, setCurrentCategory] = useState(null);
  const [formData, setFormData] = useState({ nama_kategori: '', deskripsi: '', foto_thumbnail: '' });
  const [file, setFile] = useState(null);
  const { toast } = useToast();
  const { uploadImage, uploading } = useImageUpload();

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from('berita_kategori').select('*').order('urutan', { ascending: true }).order('created_at', { ascending: false });
      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Gagal memuat kategori.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCategories(); }, []);

  const handleOpenModal = (category = null) => {
    setCurrentCategory(category);
    setFormData(category ? { nama_kategori: category.nama_kategori, deskripsi: category.deskripsi || '', foto_thumbnail: category.foto_thumbnail || '' } : { nama_kategori: '', deskripsi: '', foto_thumbnail: '' });
    setFile(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.nama_kategori) return toast({ variant: 'destructive', title: 'Error', description: 'Nama kategori wajib diisi' });

    try {
      let imageUrl = formData.foto_thumbnail;
      if (file) {
        imageUrl = await uploadImage(file, 'categories');
        if (!imageUrl) return;
      }

      const payload = { ...formData, foto_thumbnail: imageUrl };

      if (currentCategory) {
        const { error } = await supabase.from('berita_kategori').update(payload).eq('id', currentCategory.id);
        if (error) throw error;
        toast({ title: 'Sukses', description: 'Kategori diperbarui' });
      } else {
        // Set default urutan for new category to be at the end
        const newUrutan = categories.length;
        const { error } = await supabase.from('berita_kategori').insert([{ ...payload, urutan: newUrutan }]);
        if (error) throw error;
        toast({ title: 'Sukses', description: 'Kategori ditambahkan' });
      }
      setIsModalOpen(false);
      fetchCategories();
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  };

  const handleDelete = async () => {
    try {
      const { error } = await supabase.from('berita_kategori').delete().eq('id', currentCategory.id);
      if (error) throw error;
      toast({ title: 'Sukses', description: 'Kategori dihapus' });
      setIsDeleteModalOpen(false);
      fetchCategories();
    } catch (error) {
      if (error.code === '23503') {
        toast({ variant: 'destructive', title: 'Gagal Menghapus', description: 'Kategori ini sedang digunakan oleh Berita atau Kegiatan. Hapus konten terkait terlebih dahulu.' });
      } else {
        toast({ variant: 'destructive', title: 'Error', description: error.message });
      }
    }
  };

  return (
    <div className="p-6 space-y-6 bg-[#F8FAFC] min-h-screen font-poppins">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Kategori Berita</h1>
          <p className="text-slate-500 text-sm">Kelola pengelompokan topik untuk berita dan kegiatan.</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Button 
            onClick={() => navigate('/admin/berita/kategori-urutan')} 
            variant="outline" 
            className="flex-1 sm:flex-none border-[#3B82F6] text-[#3B82F6] hover:bg-blue-50"
          >
            <ListOrdered className="w-4 h-4 mr-2" /> Atur Urutan
          </Button>
          <Button 
            onClick={() => handleOpenModal()} 
            className="flex-1 sm:flex-none bg-[#3B82F6] hover:bg-[#1E40AF] shadow-md hover:scale-105 transition-all"
          >
            <Plus className="w-4 h-4 mr-2" /> Tambah Kategori
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-700 font-semibold">
            <tr>
              <th className="px-4 py-3 w-16 text-center">Urutan</th>
              <th className="px-4 py-3 w-24">Thumbnail</th>
              <th className="px-4 py-3 w-1/4">Nama Kategori</th>
              <th className="px-4 py-3 w-1/2">Deskripsi</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? <tr><td colSpan="5" className="text-center py-8"><Loader2 className="w-6 h-6 animate-spin mx-auto text-blue-600"/></td></tr> : 
             categories.length === 0 ? <tr><td colSpan="5" className="text-center py-8 text-slate-500">Belum ada kategori.</td></tr> :
             categories.map((c, index) => (
              <tr key={c.id} className="border-t border-slate-100 hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3 text-center text-slate-400 font-medium">{index + 1}</td>
                <td className="px-4 py-3">
                  {c.foto_thumbnail ? (
                    <img src={c.foto_thumbnail} alt={c.nama_kategori} className="w-12 h-12 rounded-lg object-cover shadow-sm" />
                  ) : (
                    <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 text-xs">No Img</div>
                  )}
                </td>
                <td className="px-4 py-3 font-medium text-slate-900">{c.nama_kategori}</td>
                <td className="px-4 py-3 text-slate-600 truncate max-w-md">{c.deskripsi || '-'}</td>
                <td className="px-4 py-3 text-right">
                  <Button variant="ghost" size="sm" onClick={() => handleOpenModal(c)} className="hover:bg-blue-50"><Edit className="w-4 h-4 text-blue-600" /></Button>
                  <Button variant="ghost" size="sm" onClick={() => { setCurrentCategory(c); setIsDeleteModalOpen(true); }} className="hover:bg-red-50"><Trash2 className="w-4 h-4 text-red-600" /></Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="font-poppins">
          <DialogHeader><DialogTitle className="text-xl font-bold">{currentCategory ? 'Edit Kategori' : 'Tambah Kategori'}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            <div className="space-y-2">
              <Label>Nama Kategori</Label>
              <Input value={formData.nama_kategori} onChange={e => setFormData({...formData, nama_kategori: e.target.value})} required placeholder="Misal: Info Pesantren" />
            </div>
            <div className="space-y-2">
              <Label>Deskripsi</Label>
              <Textarea value={formData.deskripsi} onChange={e => setFormData({...formData, deskripsi: e.target.value})} placeholder="Deskripsi singkat kategori" rows={3} />
            </div>
            <div className="space-y-2">
              <Label>Foto Thumbnail (Opsional)</Label>
              <Input type="file" accept="image/*" onChange={e => setFile(e.target.files[0])} />
              {formData.foto_thumbnail && !file && <p className="text-xs text-blue-500 mt-1">Gambar saat ini sudah tersimpan.</p>}
            </div>
            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Batal</Button>
              <Button type="submit" className="bg-[#3B82F6] hover:bg-[#1E40AF]" disabled={uploading}>{uploading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : 'Simpan Kategori'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <DialogContent className="font-poppins">
          <DialogHeader><DialogTitle className="text-red-600">Konfirmasi Hapus</DialogTitle></DialogHeader>
          <p>Yakin ingin menghapus kategori <strong>{currentCategory?.nama_kategori}</strong>?</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteModalOpen(false)}>Batal</Button>
            <Button variant="destructive" onClick={handleDelete}>Ya, Hapus</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminBeritaKategoriPage;