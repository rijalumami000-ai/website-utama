import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Plus, Edit, Trash2 } from 'lucide-react';
import { useImageUpload } from '@/hooks/useImageUpload';

const AdminKegiatanListPage = () => {
  const [kegiatan, setKegiatan] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentKegiatan, setCurrentKegiatan] = useState(null);
  const [formData, setFormData] = useState({ title: '', kategori_id: '', description: '', foto_thumbnail: '', tanggal_kegiatan: new Date().toISOString().split('T')[0] });
  const [file, setFile] = useState(null);
  const { toast } = useToast();
  const { uploadImage, uploading } = useImageUpload();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [kegRes, catRes] = await Promise.all([
        supabase.from('kegiatan').select('*, kategori:kategori_id(nama_kategori)').order('created_at', { ascending: false }),
        supabase.from('berita_kategori').select('id, nama_kategori').order('nama_kategori', { ascending: true })
      ]);
      
      if (kegRes.error) throw kegRes.error;
      if (catRes.error) throw catRes.error;

      setKegiatan(kegRes.data || []);
      setCategories(catRes.data || []);
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Gagal memuat data.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleOpenModal = (item = null) => {
    setCurrentKegiatan(item);
    setFormData(item ? { 
      title: item.title, 
      kategori_id: item.kategori_id || '', 
      description: item.description || '', 
      foto_thumbnail: item.foto_thumbnail || item.image_url || '', 
      tanggal_kegiatan: item.tanggal_kegiatan || (item.start_date ? item.start_date.split('T')[0] : new Date().toISOString().split('T')[0]) 
    } : { title: '', kategori_id: '', description: '', foto_thumbnail: '', tanggal_kegiatan: new Date().toISOString().split('T')[0] });
    setFile(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.kategori_id) return toast({ variant: 'destructive', title: 'Error', description: 'Judul dan Kategori wajib diisi' });

    try {
      let imageUrl = formData.foto_thumbnail;
      if (file) {
        imageUrl = await uploadImage(file, 'kegiatan');
        if (!imageUrl) return;
      }

      const payload = { 
        title: formData.title, 
        kategori_id: formData.kategori_id, 
        description: formData.description, 
        foto_thumbnail: imageUrl, 
        image_url: imageUrl, 
        tanggal_kegiatan: formData.tanggal_kegiatan,
        start_date: formData.tanggal_kegiatan,
        category: categories.find(c => c.id === formData.kategori_id)?.nama_kategori || 'Kegiatan',
        status: 'Upcoming'
      };

      if (currentKegiatan) {
        const { error } = await supabase.from('kegiatan').update(payload).eq('id', currentKegiatan.id);
        if (error) throw error;
        toast({ title: 'Sukses', description: 'Kegiatan diperbarui' });
      } else {
        const { error } = await supabase.from('kegiatan').insert([payload]);
        if (error) throw error;
        toast({ title: 'Sukses', description: 'Kegiatan ditambahkan' });
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  };

  const handleDelete = async () => {
    try {
      const { error } = await supabase.from('kegiatan').delete().eq('id', currentKegiatan.id);
      if (error) throw error;
      toast({ title: 'Sukses', description: 'Kegiatan dihapus' });
      setIsDeleteModalOpen(false);
      fetchData();
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  };

  return (
    <div className="p-6 space-y-6 bg-[#F8FAFC] min-h-screen font-poppins">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Daftar Kegiatan</h1>
          <p className="text-slate-500 text-sm">Kelola agenda dan dokumentasi kegiatan pesantren.</p>
        </div>
        <Button onClick={() => handleOpenModal()} className="bg-[#3B82F6] hover:bg-[#1E40AF] shadow-md hover:scale-105 transition-all"><Plus className="w-4 h-4 mr-2" /> Tambah Kegiatan</Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-700 font-semibold">
            <tr>
              <th className="px-4 py-3">Judul Kegiatan</th>
              <th className="px-4 py-3">Kategori</th>
              <th className="px-4 py-3">Tanggal Pelaksanaan</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? <tr><td colSpan="4" className="text-center py-8"><Loader2 className="w-6 h-6 animate-spin mx-auto text-blue-600"/></td></tr> : 
             kegiatan.length === 0 ? <tr><td colSpan="4" className="text-center py-8 text-slate-500">Belum ada kegiatan.</td></tr> :
             kegiatan.map(k => (
              <tr key={k.id} className="border-t border-slate-100 hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3 font-medium text-slate-900 max-w-xs truncate">{k.title}</td>
                <td className="px-4 py-3 text-slate-600">{k.kategori?.nama_kategori || k.category || '-'}</td>
                <td className="px-4 py-3 text-slate-600">{k.tanggal_kegiatan ? new Date(k.tanggal_kegiatan).toLocaleDateString('id-ID') : (k.start_date ? new Date(k.start_date).toLocaleDateString('id-ID') : '-')}</td>
                <td className="px-4 py-3 text-right">
                  <Button variant="ghost" size="sm" onClick={() => handleOpenModal(k)} className="hover:bg-blue-50"><Edit className="w-4 h-4 text-blue-600" /></Button>
                  <Button variant="ghost" size="sm" onClick={() => { setCurrentKegiatan(k); setIsDeleteModalOpen(true); }} className="hover:bg-red-50"><Trash2 className="w-4 h-4 text-red-600" /></Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto font-poppins">
          <DialogHeader><DialogTitle className="text-xl font-bold">{currentKegiatan ? 'Edit Kegiatan' : 'Tambah Kegiatan'}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2 md:col-span-2">
                <Label>Judul Kegiatan</Label>
                <Input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} required />
              </div>
              <div className="space-y-2">
                <Label>Kategori</Label>
                <Select value={formData.kategori_id} onValueChange={v => setFormData({...formData, kategori_id: v})}>
                  <SelectTrigger><SelectValue placeholder="Pilih Kategori" /></SelectTrigger>
                  <SelectContent>
                    {categories.map(c => <SelectItem key={c.id} value={c.id}>{c.nama_kategori}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Tanggal Kegiatan</Label>
                <Input type="date" value={formData.tanggal_kegiatan} onChange={e => setFormData({...formData, tanggal_kegiatan: e.target.value})} />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>Foto Thumbnail / Dokumentasi</Label>
                <Input type="file" accept="image/*" onChange={e => setFile(e.target.files[0])} />
                {formData.foto_thumbnail && !file && <p className="text-xs text-blue-500 mt-1">Gambar sudah ada. Upload baru untuk mengganti.</p>}
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>Deskripsi Kegiatan</Label>
                <Textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} rows={6} />
              </div>
            </div>
            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Batal</Button>
              <Button type="submit" className="bg-[#3B82F6] hover:bg-[#1E40AF]" disabled={uploading}>{uploading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : 'Simpan Kegiatan'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <DialogContent className="font-poppins">
          <DialogHeader><DialogTitle className="text-red-600">Konfirmasi Hapus</DialogTitle></DialogHeader>
          <p>Yakin ingin menghapus kegiatan <strong>{currentKegiatan?.title}</strong>? Data yang dihapus tidak dapat dikembalikan.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteModalOpen(false)}>Batal</Button>
            <Button variant="destructive" onClick={handleDelete}>Ya, Hapus</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminKegiatanListPage;