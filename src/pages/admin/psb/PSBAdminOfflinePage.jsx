import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { UserPlus, Download, Eye, Edit, Trash2, Search, MessageCircle, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import RegistrationFormMultiStep from '@/components/RegistrationFormMultiStep';
import { Label } from '@/components/ui/label';
import { SlideUp } from '@/components/ui/AnimationUtilities';
import { Skeleton } from '@/components/ui/skeleton';
import { deletePendaftar, updateOfflineRegistrant, createOfflineRegistrant } from '@/services/psbService';
import { formatDateIndonesian } from '@/utils/dateUtils';
import { Link } from 'react-router-dom';
import SendWhatsAppMessageDialog from '@/components/admin/psb/SendWhatsAppMessageDialog';

const PSBAdminOfflinePage = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [deletedCount, setDeletedCount] = useState(0);
  
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [detailModal, setDetailModal] = useState({ open: false, data: null });
  const [editModal, setEditModal] = useState({ open: false, data: null });
  const [deleteModal, setDeleteModal] = useState({ open: false, data: null });
  const [waModal, setWaModal] = useState({ open: false, registrant: null });
  
  const [isUpdating, setIsUpdating] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: regs, error } = await supabase
        .from('registrations')
        .select(`*, gelombang:psb_gelombang_id(id, nama_gelombang)`)
        .eq('tipe_pendaftaran', 'Offline')
        .eq('is_deleted', false)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setData(regs || []);

      const { count } = await supabase.from('riwayat_hapus').select('*', { count: 'exact', head: true });
      setDeletedCount(count || 0);
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Gagal memuat data offline.' });
    } finally {
      setLoading(false);
    }
  };

  const handleAddSubmit = async (formData) => {
    setIsUpdating(true);
    try {
      // Use the centralized robust function from psbService that handles retries and uniqueness
      const result = await createOfflineRegistrant(formData);
      
      if (!result.success) {
        throw new Error(result.error);
      }

      toast({ title: "Berhasil", description: `Data pendaftar ${formData.nama_santri} berhasil disimpan.` });
      setIsAddModalOpen(false);
      fetchData();
    } catch (err) {
      toast({ variant: "destructive", title: "Gagal Menambahkan", description: err.message });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleEditSubmit = async (formData) => {
    setIsUpdating(true);
    try {
      const result = await updateOfflineRegistrant(editModal.data.id, formData);
      if (result.success) {
        toast({ title: "Berhasil", description: "Data pendaftar offline berhasil diperbarui." });
        setEditModal({ open: false, data: null });
        fetchData();
      } else {
        throw new Error(result.error);
      }
    } catch (err) {
      toast({ variant: "destructive", title: "Gagal Memperbarui", description: err.message });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    setIsUpdating(true);
    try {
      const result = await deletePendaftar(deleteModal.data.id, 'Admin PSB');
      if (!result.success) throw new Error(result.error);
      toast({ title: "Berhasil", description: "Data dipindahkan ke riwayat hapus." });
      setDeleteModal({ open: false, data: null });
      fetchData();
    } catch (err) {
      toast({ variant: "destructive", title: "Gagal", description: "Gagal menghapus data." });
    } finally {
      setIsUpdating(false);
    }
  };

  const filteredData = data.filter(item => item.nama_santri?.toLowerCase().includes(searchTerm.toLowerCase()) || item.registration_number?.toLowerCase().includes(searchTerm.toLowerCase()));
  const paginatedData = filteredData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const getPhone = (item) => item.nomor_wa_ayah || item.nomor_wa_ibu || item.nomor_wa_wali;

  return (
    <div className="space-y-6 font-poppins">
      <SlideUp className="flex justify-between items-center flex-wrap gap-4">
        <h1 className="text-2xl font-bold text-[#0F172A]">Pendaftaran Offline (Langsung)</h1>
        <div className="flex gap-3 items-center">
          <Link to="/psb/admin/riwayat-hapus" className="flex items-center text-sm font-medium text-red-600 hover:text-red-700 bg-red-50 px-3 py-1.5 rounded-full border border-red-100">
            <Trash2 className="w-4 h-4 mr-1.5" /> Riwayat Hapus <span className="ml-1.5 bg-red-100 text-red-700 px-1.5 rounded-full text-xs font-bold">{deletedCount}</span>
          </Link>
          <Button onClick={() => setIsAddModalOpen(true)} className="bg-[#3B82F6] hover:bg-blue-700 text-white px-6">
            <UserPlus className="w-4 h-4 mr-2" /> Tambah Pendaftar
          </Button>
        </div>
      </SlideUp>

      <SlideUp delay={0.2} className="bg-white rounded-xl shadow-lg border border-[#E2E8F0] p-6">
        <div className="max-w-md mb-6">
          <Label className="text-xs mb-1.5 block text-[#64748B]">Cari Nama/No. Daftar</Label>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-[#94A3B8]" />
            <Input placeholder="Ketik pencarian..." value={searchTerm} onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }} className="h-10 pl-9 text-slate-900 border-slate-300"/>
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-[#E2E8F0] shadow-sm">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F8FAFC] text-[#1E293B] border-b border-[#E2E8F0]">
              <tr>
                <th className="px-4 py-3 font-semibold">No</th>
                <th className="px-4 py-3 font-semibold">No. Daftar</th>
                <th className="px-4 py-3 font-semibold">Nama Santri</th>
                <th className="px-4 py-3 font-semibold">Tgl Lahir</th>
                <th className="px-4 py-3 font-semibold">Jenjang</th>
                <th className="px-4 py-3 font-semibold text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, idx) => <tr key={idx} className="border-b"><td colSpan="6" className="px-4 py-3"><Skeleton className="h-6 w-full" /></td></tr>)
              ) : paginatedData.length === 0 ? (
                <tr><td colSpan="6" className="text-center py-8 text-slate-500">Belum ada data pendaftar offline.</td></tr>
              ) : (
                paginatedData.map((item, index) => (
                  <tr key={item.id} className="border-b border-[#E2E8F0] hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3">{(currentPage - 1) * itemsPerPage + index + 1}</td>
                    <td className="px-4 py-3 font-mono text-[#3B82F6] font-medium">{item.registration_number}</td>
                    <td className="px-4 py-3 font-bold text-[#1E293B]">{item.nama_santri}</td>
                    <td className="px-4 py-3 text-[#64748B]">{formatDateIndonesian(item.tanggal_lahir)}</td>
                    <td className="px-4 py-3 font-medium text-[#64748B]">{item.jenjang_pendidikan}</td>
                    <td className="px-4 py-3 flex gap-1 justify-center">
                      <Button variant="ghost" size="sm" onClick={() => setWaModal({ open: true, registrant: item })} disabled={!getPhone(item)} className="text-[#25D366] h-8 w-8 p-0"><MessageCircle className="w-4 h-4"/></Button>
                      <Button variant="ghost" size="sm" onClick={() => setDetailModal({ open: true, data: item })} className="text-[#3B82F6] h-8 w-8 p-0"><Eye className="w-4 h-4"/></Button>
                      <Button variant="ghost" size="sm" onClick={() => setEditModal({ open: true, data: item })} className="text-[#F59E0B] h-8 w-8 p-0"><Edit className="w-4 h-4"/></Button>
                      <Button variant="ghost" size="sm" onClick={() => setDeleteModal({ open: true, data: item })} className="text-[#EF4444] h-8 w-8 p-0"><Trash2 className="w-4 h-4"/></Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </SlideUp>

      <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
        <DialogContent className="max-w-4xl p-0 border-none bg-transparent shadow-none">
          <RegistrationFormMultiStep isOffline={true} onSubmit={handleAddSubmit} isSubmitting={isUpdating} />
        </DialogContent>
      </Dialog>

      <Dialog open={editModal.open} onOpenChange={(open) => setEditModal({ ...editModal, open })}>
        <DialogContent className="max-w-4xl p-0 border-none bg-transparent shadow-none">
          {editModal.data && <RegistrationFormMultiStep initialData={editModal.data} isOffline={true} onSubmit={handleEditSubmit} isSubmitting={isUpdating}/>}
        </DialogContent>
      </Dialog>

      <Dialog open={detailModal.open} onOpenChange={(open) => setDetailModal({ ...detailModal, open })}>
        <DialogContent className="max-w-2xl"><DialogHeader><DialogTitle>Biodata Pendaftar Offline</DialogTitle></DialogHeader>{detailModal.data && (<p>{detailModal.data.nama_santri}</p>)}<DialogFooter><Button onClick={() => setDetailModal({ open: false, data: null })}>Tutup</Button></DialogFooter></DialogContent>
      </Dialog>

      <Dialog open={deleteModal.open} onOpenChange={(open) => setDeleteModal({ ...deleteModal, open })}>
        <DialogContent className="max-w-md font-poppins"><DialogHeader><DialogTitle className="text-red-600"><AlertTriangle className="w-5 h-5"/> Hapus Data Offline</DialogTitle></DialogHeader><div className="py-4"><p>Hapus <strong>{deleteModal.data?.nama_santri}</strong>?</p></div><DialogFooter><Button variant="outline" onClick={() => setDeleteModal({ open: false, data: null })}>Batal</Button><Button className="bg-red-600 text-white" onClick={handleDelete} disabled={isUpdating}>Hapus</Button></DialogFooter></DialogContent>
      </Dialog>

      <SendWhatsAppMessageDialog open={waModal.open} onOpenChange={(open) => setWaModal({ ...waModal, open })} registrant={waModal.registrant} />
    </div>
  );
};

export default PSBAdminOfflinePage;