import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const PSBAdminBrosurSection = () => {
  const { toast } = useToast();
  const [brosur, setBrosur] = useState([]);
  const [modal, setModal] = useState({ open: false, data: { nama_brosur: '', link_download: '', deskripsi: '', urutan: 0 } });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from('psb_brosur').select('*').order('urutan', { ascending: true });
      if (error) throw error;
      setBrosur(data || []);
    } catch (err) {
      toast({ variant: 'destructive', title: 'Error', description: 'Gagal memuat data brosur.' });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (modal.data.id) {
        const { error } = await supabase.from('psb_brosur').update({
          nama_brosur: modal.data.nama_brosur,
          link_download: modal.data.link_download,
          deskripsi: modal.data.deskripsi,
          urutan: modal.data.urutan,
          updated_at: new Date()
        }).eq('id', modal.data.id);
        if (error) throw error;
        toast({ title: 'Sukses', description: 'Brosur berhasil diupdate.' });
      } else {
        const { error } = await supabase.from('psb_brosur').insert([{
          nama_brosur: modal.data.nama_brosur,
          link_download: modal.data.link_download,
          deskripsi: modal.data.deskripsi,
          urutan: modal.data.urutan
        }]);
        if (error) throw error;
        toast({ title: 'Sukses', description: 'Brosur berhasil ditambahkan.' });
      }
      setModal({ open: false, data: { nama_brosur: '', link_download: '', deskripsi: '', urutan: 0 } });
      fetchData();
    } catch (err) {
      toast({ variant: 'destructive', title: 'Error', description: 'Gagal menyimpan brosur.' });
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Hapus brosur ini?')) return;
    try {
      const { error } = await supabase.from('psb_brosur').delete().eq('id', id);
      if (error) throw error;
      toast({ title: 'Sukses', description: 'Brosur berhasil dihapus.' });
      fetchData();
    } catch (err) {
      toast({ variant: 'destructive', title: 'Error', description: 'Gagal menghapus brosur.' });
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-[#E2E8F0] shadow-sm">
      <div className="flex justify-between items-center mb-4 border-b border-[#E2E8F0] pb-2">
        <h2 className="text-lg font-bold text-[#0F172A]">Kelola Unduhan / Brosur</h2>
        <Dialog open={modal.open} onOpenChange={(open) => setModal({...modal, open})}>
          <DialogTrigger asChild>
            <Button size="sm" onClick={() => setModal({ open: true, data: { nama_brosur: '', link_download: '', deskripsi: '', urutan: 0 }})}>
              <Plus className="w-4 h-4 mr-1" /> Tambah Brosur
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{modal.data.id ? 'Edit Brosur' : 'Tambah Brosur'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSave} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Nama Brosur</Label>
                <Input value={modal.data.nama_brosur} onChange={e => setModal({...modal, data: {...modal.data, nama_brosur: e.target.value}})} required />
              </div>
              <div className="space-y-2">
                <Label>Link Download (Google Drive/PDF)</Label>
                <Input value={modal.data.link_download} onChange={e => setModal({...modal, data: {...modal.data, link_download: e.target.value}})} required />
              </div>
              <div className="space-y-2">
                <Label>Deskripsi</Label>
                <Textarea value={modal.data.deskripsi} onChange={e => setModal({...modal, data: {...modal.data, deskripsi: e.target.value}})} rows={3} />
              </div>
              <div className="space-y-2">
                <Label>Urutan Tampil</Label>
                <Input type="number" value={modal.data.urutan} onChange={e => setModal({...modal, data: {...modal.data, urutan: parseInt(e.target.value)}})} required />
              </div>
              <Button type="submit" className="w-full">Simpan</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#F8FAFC] text-[#1E293B]">
            <tr>
              <th className="p-3">Urutan</th>
              <th className="p-3">Nama Brosur</th>
              <th className="p-3 hidden md:table-cell">Link</th>
              <th className="p-3">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {brosur.map(item => (
              <tr key={item.id} className="border-b border-[#E2E8F0] hover:bg-[#F8FAFC]">
                <td className="p-3 font-semibold">{item.urutan}</td>
                <td className="p-3">{item.nama_brosur}</td>
                <td className="p-3 hidden md:table-cell text-blue-500 truncate max-w-[200px]"><a href={item.link_download} target="_blank" rel="noreferrer">{item.link_download}</a></td>
                <td className="p-3 flex gap-2">
                  <Button variant="ghost" size="sm" onClick={() => setModal({ open: true, data: item })}><Edit className="w-4 h-4 text-[#3B82F6]"/></Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(item.id)}><Trash2 className="w-4 h-4 text-[#EF4444]"/></Button>
                </td>
              </tr>
            ))}
            {brosur.length === 0 && !loading && (
               <tr><td colSpan="4" className="p-4 text-center text-[#64748B]">Belum ada brosur/unduhan.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PSBAdminBrosurSection;