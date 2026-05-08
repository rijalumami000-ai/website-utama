import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const PSBAdminGelombangPage = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    nama_gelombang: '',
    kuota: '',
    tanggal_mulai: '',
    tanggal_selesai: '',
    status: 'Aktif'
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: gelombang, error } = await supabase
        .from('gelombang')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setData(gelombang || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({ variant: 'destructive', title: 'Error', description: 'Gagal memuat data.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (new Date(formData.tanggal_selesai) <= new Date(formData.tanggal_mulai)) {
      toast({ variant: "destructive", title: "Validasi Gagal", description: "Tanggal Selesai harus setelah Tanggal Mulai" });
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.from('gelombang').insert([{
        ...formData,
        kuota: parseInt(formData.kuota)
      }]);

      if (error) throw error;

      toast({ title: "Sukses!", description: "Gelombang baru berhasil ditambahkan." });
      setIsModalOpen(false);
      setFormData({ nama_gelombang: '', kuota: '', tanggal_mulai: '', tanggal_selesai: '', status: 'Aktif' });
      fetchData();
    } catch (error) {
      console.error("Error inserting gelombang:", error);
      toast({ variant: "destructive", title: "Error", description: "Gagal menyimpan gelombang." });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 font-poppins">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-[#0F172A]">Setting Gelombang</h1>
        
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#3B82F6] hover:bg-[#1E40AF] font-semibold">
              <Plus className="w-4 h-4 mr-2" /> Tambah Gelombang
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-[#0F172A]">Tambah Gelombang Baru</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddSubmit} className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Nama Gelombang</Label>
                <Input name="nama_gelombang" value={formData.nama_gelombang} onChange={handleChange} required placeholder="Contoh: Gelombang 1" />
              </div>
              <div className="space-y-2">
                <Label>Kuota</Label>
                <Input type="number" name="kuota" value={formData.kuota} onChange={handleChange} required placeholder="Contoh: 100" min="1" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Tanggal Mulai</Label>
                  <Input type="date" name="tanggal_mulai" value={formData.tanggal_mulai} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label>Tanggal Selesai</Label>
                  <Input type="date" name="tanggal_selesai" value={formData.tanggal_selesai} onChange={handleChange} required />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <select name="status" value={formData.status} onChange={handleChange} className="flex h-12 w-full rounded-lg border border-[#E2E8F0] bg-white px-4 py-3 text-sm text-[#1E293B] focus-visible:outline-none focus-visible:border-[#3B82F6]">
                  <option value="Aktif">Aktif</option>
                  <option value="Tidak Aktif">Tidak Aktif</option>
                </select>
              </div>
              <Button type="submit" className="w-full bg-[#10B981] hover:bg-[#059669] text-white" isLoading={isSubmitting}>Simpan Gelombang</Button>
            </form>
          </DialogContent>
        </Dialog>

      </div>

      <div className="bg-white rounded-xl shadow-sm border border-[#E2E8F0] p-6 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#F8FAFC] text-[#1E293B] border-b border-[#E2E8F0]">
            <tr>
              <th className="px-4 py-3 font-semibold">No</th>
              <th className="px-4 py-3 font-semibold">Nama Gelombang</th>
              <th className="px-4 py-3 font-semibold">Kuota</th>
              <th className="px-4 py-3 font-semibold">Periode</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="6" className="text-center py-8 text-[#64748B]">Loading...</td></tr>
            ) : data.length === 0 ? (
              <tr><td colSpan="6" className="text-center py-8 text-[#64748B]">Belum ada data gelombang</td></tr>
            ) : (
              data.map((item, index) => (
                <tr key={item.id} className="border-b border-[#E2E8F0] hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-4 py-3">{index + 1}</td>
                  <td className="px-4 py-3 font-bold text-[#1E293B]">{item.nama_gelombang}</td>
                  <td className="px-4 py-3 font-medium text-[#64748B]">{item.kuota || '-'}</td>
                  <td className="px-4 py-3 text-[#64748B]">
                    {item.tanggal_mulai ? `${item.tanggal_mulai} s/d ${item.tanggal_selesai}` : '-'}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${item.status === 'Aktif' ? 'bg-[#ECFDF5] text-[#10B981] border-[#A7F3D0]' : 'bg-[#F1F5F9] text-[#64748B] border-[#CBD5E1]'}`}>
                      {item.status || 'Aktif'}
                    </span>
                  </td>
                  <td className="px-4 py-3 flex gap-2">
                    <Button variant="ghost" size="sm" className="text-[#3B82F6] hover:bg-[#EFF6FF] p-2"><Edit className="w-4 h-4"/></Button>
                    <Button variant="ghost" size="sm" className="text-[#EF4444] hover:bg-[#FEF2F2] p-2"><Trash2 className="w-4 h-4"/></Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PSBAdminGelombangPage;