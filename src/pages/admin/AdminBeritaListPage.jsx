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

const AdminBeritaListPage = () => {
  const [berita, setBerita] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentBerita, setCurrentBerita] = useState(null);
  const [formData, setFormData] = useState({ title: '', kategori_id: '', content: '', image_url: '', dibuat_oleh: '', published_at: new Date().toISOString().split('T')[0] });
  const [file, setFile] = useState(null);
  const { toast } = useToast();
  const { uploadImage, uploading } = useImageUpload();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [beritaRes, catRes] = await Promise.all([
        supabase.from('berita').select('*, kategori:kategori_id(nama_kategori)').order('created_at', { ascending: false }),
        supabase.from('berita_kategori').select('id, nama_kategori').order('nama_kategori', { ascending: true })
      ]);
      
      if (beritaRes.error) throw beritaRes.error;
      if (catRes.error) throw catRes.error;

      setBerita(beritaRes.data || []);
      setCategories(catRes.data || []);
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Gagal memuat data.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleOpenModal = (item = null) => {
    setCurrentBerita(item);
    setFormData(item ? { 
      title: item.title, 
      kategori_id: item.kategori_id || '', 
      content: item.content || '', 
      image_url: item.image_url || '', 
      dibuat_oleh: item.dibuat_oleh || '', 
      published_at: item.published_at ? item.published_at.split('T')[0] : new Date().toISOString().split('T')[0] 
    } : { title: '', kategori_id: '', content: '', image_url: '', dibuat_oleh: '', published_at: new Date().toISOString().split('T')[0] });
    setFile(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.kategori_id) return toast({ variant: 'destructive', title: 'Error', description: 'Judul dan Kategori wajib diisi' });

    try {
      let imageUrl = formData.image_url;
      if (file) {
        imageUrl = await uploadImage(file, 'berita');
        if (!imageUrl) return;
      }

      const payload = { ...formData, image_url: imageUrl, status: 'Published', category: categories.find(c => c.id === formData.kategori_id)?.nama_kategori || 'Uncategorized' };

      if (currentBerita) {
        const { error } = await supabase.from('berita').update(payload).eq('id', currentBerita.id);
        if (error) throw error;
        toast({ title: 'Sukses', description: 'Berita diperbarui' });
      } else {
        const { error } = await supabase.from('berita').insert([payload]);
        if (error) throw error;
        toast({ title: 'Sukses', description: 'Berita ditambahkan' });
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  };

  const handleDelete = async () => {
    try {
      const { error } = await supabase.from('berita').delete().eq('id', currentBerita.id);
      if (error) throw error;
      toast({ title: 'Sukses', description: 'Berita dihapus' });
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
          <h1 className="text-2xl font-bold text-[#0F172A]">Daftar Berita</h1>
          <p className="text-slate-500 text-sm">Kelola semua artikel dan berita pondok pesantren.</p>
        </div>
        <Button onClick={() => handleOpenModal()} className="bg-[#3B82F6] hover:bg-[#1E40AF] shadow-md hover:scale-105 transition-all"><Plus className="w-4 h-4 mr-2" /> Tambah Berita</Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-700 font-semibold">
            <tr>
              <th className="px-4 py-3">Judul</th>
              <th className="px-4 py-3">Kategori</th>
              <th className="px-4 py-3">Sumber</th>
              <th className="px-4 py-3">Waktu Publikasi</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? <tr><td colSpan="5" className="text-center py-8"><Loader2 className="w-6 h-6 animate-spin mx-auto text-blue-600"/></td></tr> : 
             berita.length === 0 ? <tr><td colSpan="5" className="text-center py-8 text-slate-500">Belum ada berita.</td></tr> :
             berita.map(b => (
              <tr key={b.id} className="border-t border-slate-100 hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3 font-medium text-slate-900 max-w-xs truncate">{b.title}</td>
                <td className="px-4 py-3 text-slate-600">{b.kategori?.nama_kategori || b.category || '-'}</td>
                <td className="px-4 py-3 text-slate-600">{b.dibuat_oleh || '-'}</td>
                <td className="px-4 py-3 text-slate-600">{b.published_at ? new Date(b.published_at).toLocaleDateString('id-ID') : '-'}</td>
                <td className="px-4 py-3 text-right">
                  <Button variant="ghost" size="sm" onClick={() => handleOpenModal(b)} className="hover:bg-blue-50"><Edit className="w-4 h-4 text-blue-600" /></Button>
                  <Button variant="ghost" size="sm" onClick={() => { setCurrentBerita(b); setIsDeleteModalOpen(true); }} className="hover:bg-red-50"><Trash2 className="w-4 h-4 text-red-600" /></Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto font-poppins">
          <DialogHeader><DialogTitle className="text-xl font-bold">{currentBerita ? 'Edit Berita' : 'Tambah Berita'}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2 md:col-span-2">
                <Label>Judul Berita</Label>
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
                <Label>Sumber / Penulis</Label>
                <Input value={formData.dibuat_oleh} onChange={e => setFormData({...formData, dibuat_oleh: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Waktu Publikasi</Label>
                <Input type="date" value={formData.published_at} onChange={e => setFormData({...formData, published_at: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Foto Thumbnail</Label>
                <Input type="file" accept="image/*" onChange={e => setFile(e.target.files[0])} />
                {formData.image_url && !file && <p className="text-xs text-blue-500 mt-1">Gambar sudah ada. Upload baru untuk mengganti.</p>}
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>Isi Berita</Label>
                <Textarea value={formData.content} onChange={e => setFormData({...formData, content: e.target.value})} rows={8} />
              </div>
            </div>
            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Batal</Button>
              <Button type="submit" className="bg-[#3B82F6] hover:bg-[#1E40AF]" disabled={uploading}>{uploading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : 'Simpan Berita'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <DialogContent className="font-poppins">
          <DialogHeader><DialogTitle className="text-red-600">Konfirmasi Hapus</DialogTitle></DialogHeader>
          <p>Yakin ingin menghapus berita <strong>{currentBerita?.title}</strong>? Data yang dihapus tidak dapat dikembalikan.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteModalOpen(false)}>Batal</Button>
            <Button variant="destructive" onClick={handleDelete}>Ya, Hapus</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminBeritaListPage;