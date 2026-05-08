import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const PSBAdminKontakSection = () => {
  const { toast } = useToast();
  const [kontak, setKontak] = useState([]);
  const [modal, setModal] = useState({ open: false, data: { lembaga: '', nama_contact_person: '', nomor_wa: '', urutan: 0 } });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from('psb_kontak').select('*').order('urutan', { ascending: true });
      if (error) throw error;
      setKontak(data || []);
    } catch (err) {
      toast({ variant: 'destructive', title: 'Error', description: 'Gagal memuat data kontak.' });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (modal.data.id) {
        const { error } = await supabase.from('psb_kontak').update({
          lembaga: modal.data.lembaga,
          nama_contact_person: modal.data.nama_contact_person,
          nomor_wa: modal.data.nomor_wa,
          urutan: modal.data.urutan,
          updated_at: new Date()
        }).eq('id', modal.data.id);
        if (error) throw error;
        toast({ title: 'Sukses', description: 'Kontak berhasil diupdate.' });
      } else {
        const { error } = await supabase.from('psb_kontak').insert([{
          lembaga: modal.data.lembaga,
          nama_contact_person: modal.data.nama_contact_person,
          nomor_wa: modal.data.nomor_wa,
          urutan: modal.data.urutan
        }]);
        if (error) throw error;
        toast({ title: 'Sukses', description: 'Kontak berhasil ditambahkan.' });
      }
      setModal({ open: false, data: { lembaga: '', nama_contact_person: '', nomor_wa: '', urutan: 0 } });
      fetchData();
    } catch (err) {
      toast({ variant: 'destructive', title: 'Error', description: 'Gagal menyimpan kontak.' });
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Hapus kontak ini?')) return;
    try {
      const { error } = await supabase.from('psb_kontak').delete().eq('id', id);
      if (error) throw error;
      toast({ title: 'Sukses', description: 'Kontak berhasil dihapus.' });
      fetchData();
    } catch (err) {
      toast({ variant: 'destructive', title: 'Error', description: 'Gagal menghapus kontak.' });
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-[#E2E8F0] shadow-sm">
      <div className="flex justify-between items-center mb-4 border-b border-[#E2E8F0] pb-2">
        <h2 className="text-lg font-bold text-[#0F172A]">Kelola Contact Person (Panitia)</h2>
        <Dialog open={modal.open} onOpenChange={(open) => setModal({...modal, open})}>
          <DialogTrigger asChild>
            <Button size="sm" onClick={() => setModal({ open: true, data: { lembaga: 'Pondok Pesantren Al-Hamid', nama_contact_person: '', nomor_wa: '', urutan: 0 }})}>
              <Plus className="w-4 h-4 mr-1" /> Tambah Kontak
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{modal.data.id ? 'Edit Kontak' : 'Tambah Kontak'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSave} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Lembaga / Jenjang</Label>
                <select 
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={modal.data.lembaga} 
                  onChange={e => setModal({...modal, data: {...modal.data, lembaga: e.target.value}})} 
                  required
                >
                  <option value="">Pilih Lembaga</option>
                  <option value="Pondok Pesantren Al-Hamid">Pondok Pesantren Al-Hamid</option>
                  <option value="Madrasah Tsanawiyah">Madrasah Tsanawiyah</option>
                  <option value="Madrasah Aliyah">Madrasah Aliyah</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label>Nama Contact Person</Label>
                <Input value={modal.data.nama_contact_person} onChange={e => setModal({...modal, data: {...modal.data, nama_contact_person: e.target.value}})} required />
              </div>
              <div className="space-y-2">
                <Label>Nomor WA (contoh: 08123456789)</Label>
                <Input value={modal.data.nomor_wa} onChange={e => setModal({...modal, data: {...modal.data, nomor_wa: e.target.value}})} required />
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
              <th className="p-3">Lembaga</th>
              <th className="p-3">Nama</th>
              <th className="p-3">Nomor WA</th>
              <th className="p-3">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {kontak.map(item => (
              <tr key={item.id} className="border-b border-[#E2E8F0] hover:bg-[#F8FAFC]">
                <td className="p-3 font-semibold">{item.lembaga}</td>
                <td className="p-3">{item.nama_contact_person}</td>
                <td className="p-3">{item.nomor_wa}</td>
                <td className="p-3 flex gap-2">
                  <Button variant="ghost" size="sm" onClick={() => setModal({ open: true, data: item })}><Edit className="w-4 h-4 text-[#3B82F6]"/></Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(item.id)}><Trash2 className="w-4 h-4 text-[#EF4444]"/></Button>
                </td>
              </tr>
            ))}
            {kontak.length === 0 && !loading && (
               <tr><td colSpan="4" className="p-4 text-center text-[#64748B]">Belum ada kontak panitia.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PSBAdminKontakSection;