import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { SlideUp, AnimatedCard, FadeIn } from '@/components/ui/AnimationUtilities';
import { Skeleton } from '@/components/ui/skeleton';
import { Users, Clock, Undo2, Trash2, Search, Filter, ChevronUp, ChevronDown, AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from '@/components/ui/use-toast';
import { restorePendaftar, permanentlyDeletePendaftar } from '@/services/psbService';
import { formatDateIndonesian } from '@/utils/dateUtils';
import { motion, AnimatePresence } from 'framer-motion';

const PSBAdminRiwayatHapusPage = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState(null);
  const [stats, setStats] = useState({ total: 0, online: 0, offline: 0, today: 0, month: 0 });
  
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({ asal: 'all' });
  
  const [sortConfig, setSortConfig] = useState({ key: 'deleted_at', direction: 'desc' });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [restoreModal, setRestoreModal] = useState({ open: false, data: null });
  const [deleteDialog, setDeleteDialog] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    console.log('[PSBAdminRiwayatHapusPage] Component mounted. Initializing fetch...');
    fetchDeletedRegistrants();
  }, []);

  const fetchDeletedRegistrants = async () => {
    console.log('[fetchDeletedRegistrants] Function entry. Setting loading true.');
    setLoading(true);
    setPageError(null);
    try {
      console.log('[fetchDeletedRegistrants] Executing Supabase query for riwayat_hapus...');
      const { data: riwayat, error } = await supabase
        .from('riwayat_hapus')
        .select('*')
        .order('deleted_at', { ascending: false });

      if (error) {
        console.error('[fetchDeletedRegistrants] Supabase query error:', error);
        throw error;
      }
      
      console.log(`[fetchDeletedRegistrants] Response received. Count: ${riwayat?.length || 0}`);
      setData(riwayat || []);
      
      const s = { total: 0, online: 0, offline: 0, today: 0, month: 0 };
      const now = new Date();
      riwayat?.forEach(r => {
        s.total++;
        if (r.asal_pendaftaran === 'Online') s.online++;
        if (r.asal_pendaftaran === 'Offline') s.offline++;
        
        const delDate = new Date(r.deleted_at);
        if (delDate.toDateString() === now.toDateString()) s.today++;
        if (delDate.getMonth() === now.getMonth() && delDate.getFullYear() === now.getFullYear()) s.month++;
      });
      console.log('[fetchDeletedRegistrants] Parsed stats:', s);
      setStats(s);

    } catch (error) {
      console.error('[fetchDeletedRegistrants] Error caught in catch block:', error);
      setPageError(error.message || 'Gagal memuat data riwayat hapus.');
      toast({ variant: 'destructive', title: 'Error', description: 'Gagal memuat data riwayat hapus.' });
    } finally {
      console.log('[fetchDeletedRegistrants] Setting loading false.');
      setLoading(false);
    }
  };

  const handleRestore = async () => {
    if (!restoreModal.data?.id) return;
    console.log('[handleRestore] Called for ID:', restoreModal.data.id);
    setIsUpdating(true);
    try {
      const result = await restorePendaftar(restoreModal.data.id);
      if (!result.success) throw new Error(result.error);
      
      toast({ title: 'Berhasil', description: 'Data pendaftar berhasil dipulihkan.' });
      setRestoreModal({ open: false, data: null });
      fetchDeletedRegistrants();
    } catch (err) {
      console.error('[handleRestore] Error:', err);
      toast({ variant: 'destructive', title: 'Gagal', description: err.message || 'Gagal memulihkan data.' });
    } finally {
      setIsUpdating(false);
    }
  };

  const handlePermanentDelete = async () => {
    console.log('[handlePermanentDelete] Function entry. Target ID:', deleteDialog?.id);
    if (!deleteDialog?.id) {
      console.warn('[handlePermanentDelete] Validation failed: deleteDialog is null or missing ID.');
      return;
    }
    
    console.log('[handlePermanentDelete] Setting loading state to true.');
    setIsUpdating(true);
    
    try {
      console.log('[handlePermanentDelete] Calling permanentlyDeletePendaftar...');
      const result = await permanentlyDeletePendaftar(deleteDialog.id);
      console.log('[handlePermanentDelete] Response received from psbService:', result);
      
      if (!result.success) {
        console.error('[handlePermanentDelete] Deletion failed based on service response:', result.error);
        throw new Error(result.error);
      }
      
      console.log('[handlePermanentDelete] Showing success toast.');
      toast({ title: 'Berhasil', description: 'Data pendaftar dihapus secara permanen.' });
      
      console.log('[handlePermanentDelete] Closing dialog (setting deleteDialog to null).');
      setDeleteDialog(null);
      
      console.log('[handlePermanentDelete] Calling fetchDeletedRegistrants to refresh list.');
      fetchDeletedRegistrants();
    } catch (err) {
      console.error('[handlePermanentDelete] Error caught in catch block:', err);
      toast({ variant: 'destructive', title: 'Gagal Menghapus', description: err.message || 'Gagal menghapus data secara permanen.' });
    } finally {
      console.log('[handlePermanentDelete] Setting loading state to false.');
      setIsUpdating(false);
    }
  };

  const openDeleteDialog = (item) => {
    console.log('[openDeleteDialog] Opening dialog for item:', item);
    setDeleteDialog(item);
  };

  const closeDeleteDialog = () => {
    console.log('[closeDeleteDialog] Closing dialog.');
    setDeleteDialog(null);
  };

  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    console.log(`[requestSort] Setting sort to key: ${key}, direction: ${direction}`);
    setSortConfig({ key, direction });
  };

  // Render Fallback UI if there's a page error
  if (pageError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center p-8 bg-white rounded-xl shadow-sm border border-red-200">
        <AlertTriangle className="w-16 h-16 text-red-500 mb-4" />
        <h2 className="text-xl font-bold text-gray-900 mb-2">Terjadi Kesalahan Jaringan</h2>
        <p className="text-gray-500 mb-6">{pageError}</p>
        <Button onClick={fetchDeletedRegistrants} className="bg-blue-600 hover:bg-blue-700 text-white flex items-center">
          <RefreshCw className="w-4 h-4 mr-2" /> Coba Lagi
        </Button>
      </div>
    );
  }

  let filteredData = data.filter(item => {
    const searchLow = searchTerm.toLowerCase();
    const matchSearch = item.nama?.toLowerCase().includes(searchLow) || 
                        item.email?.toLowerCase().includes(searchLow) ||
                        item.no_hp?.toLowerCase().includes(searchLow);
    
    const matchAsal = filters.asal === 'all' || item.asal_pendaftaran === filters.asal;
    return matchSearch && matchAsal;
  });

  filteredData.sort((a, b) => {
    if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
    if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = filteredData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="space-y-6 font-poppins">
      <SlideUp><h1 className="text-2xl font-bold text-[#0F172A]">Riwayat Hapus Pendaftaran</h1></SlideUp>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Total Terhapus', value: stats.total, icon: Trash2, color: 'red' },
          { label: 'Dihapus (Online)', value: stats.online, icon: Users, color: 'blue' },
          { label: 'Dihapus (Offline)', value: stats.offline, icon: Users, color: 'orange' },
          { label: 'Dihapus Hari Ini', value: stats.today, icon: Clock, color: 'slate' },
          { label: 'Dihapus Bulan Ini', value: stats.month, icon: Clock, color: 'slate' },
        ].map((stat, i) => (
          <FadeIn key={stat.label} delay={i * 0.1}>
            <AnimatedCard className="bg-white p-4 rounded-xl shadow-md border border-[#E2E8F0] flex items-center h-full">
              <div className={`w-10 h-10 rounded-full bg-${stat.color}-100 flex items-center justify-center mr-3 flex-shrink-0`}>
                <stat.icon className={`w-5 h-5 text-${stat.color}-600`} />
              </div>
              <div>
                <p className="text-xs text-[#64748B] font-medium">{stat.label}</p>
                <p className="text-xl font-bold text-[#1E293B]">{loading ? <Skeleton className="h-6 w-12 mt-1" /> : stat.value}</p>
              </div>
            </AnimatedCard>
          </FadeIn>
        ))}
      </div>

      <SlideUp delay={0.2} className="bg-white rounded-xl shadow-lg border border-[#E2E8F0] p-6">
        <div className="flex flex-col gap-4 mb-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-[#E2E8F0] pb-4">
            <h2 className="text-lg font-bold text-[#0F172A] flex items-center"><Filter className="w-5 h-5 mr-2 text-[#3B82F6]"/> Filter & Pencarian</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <Label className="text-xs mb-1.5 block text-[#64748B]">Cari Nama/Email/No HP</Label>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-3 text-[#94A3B8]" />
                <Input 
                  placeholder="Ketik pencarian..." 
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                  className="h-10 pl-9"
                />
              </div>
            </div>
            <div>
              <Label className="text-xs mb-1.5 block text-[#64748B]">Asal Pendaftaran</Label>
              <Select value={filters.asal} onValueChange={(val) => { setFilters({...filters, asal: val}); setCurrentPage(1); }}>
                <SelectTrigger className="h-10"><SelectValue placeholder="Semua Asal" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Asal</SelectItem>
                  <SelectItem value="Online">Online</SelectItem>
                  <SelectItem value="Offline">Offline</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-[#E2E8F0] shadow-sm">
          <table className="w-full text-sm text-left transition-all">
            <thead className="bg-[#F8FAFC] text-[#1E293B] border-b border-[#E2E8F0]">
              <tr>
                <th className="px-4 py-3 font-semibold cursor-pointer hover:bg-slate-100" onClick={() => requestSort('nama')}>
                  Nama Pendaftar {sortConfig.key === 'nama' && (sortConfig.direction === 'asc' ? <ChevronUp className="inline w-3 h-3"/> : <ChevronDown className="inline w-3 h-3"/>)}
                </th>
                <th className="px-4 py-3 font-semibold">Kontak (Email/HP)</th>
                <th className="px-4 py-3 font-semibold cursor-pointer hover:bg-slate-100" onClick={() => requestSort('tanggal_lahir')}>
                  Tgl Lahir {sortConfig.key === 'tanggal_lahir' && (sortConfig.direction === 'asc' ? <ChevronUp className="inline w-3 h-3"/> : <ChevronDown className="inline w-3 h-3"/>)}
                </th>
                <th className="px-4 py-3 font-semibold cursor-pointer hover:bg-slate-100" onClick={() => requestSort('asal_pendaftaran')}>
                  Asal {sortConfig.key === 'asal_pendaftaran' && (sortConfig.direction === 'asc' ? <ChevronUp className="inline w-3 h-3"/> : <ChevronDown className="inline w-3 h-3"/>)}
                </th>
                <th className="px-4 py-3 font-semibold cursor-pointer hover:bg-slate-100" onClick={() => requestSort('deleted_at')}>
                  Dihapus Pada {sortConfig.key === 'deleted_at' && (sortConfig.direction === 'asc' ? <ChevronUp className="inline w-3 h-3"/> : <ChevronDown className="inline w-3 h-3"/>)}
                </th>
                <th className="px-4 py-3 font-semibold">Dihapus Oleh</th>
                <th className="px-4 py-3 font-semibold text-center">Aksi</th>
              </tr>
            </thead>
            <AnimatePresence mode="wait">
            <tbody key={currentPage}>
              {loading ? (
                Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx} className="border-b">
                    <td className="px-4 py-3"><Skeleton className="h-4 w-32" /></td>
                    <td className="px-4 py-3"><Skeleton className="h-4 w-24" /></td>
                    <td className="px-4 py-3"><Skeleton className="h-4 w-20" /></td>
                    <td className="px-4 py-3"><Skeleton className="h-4 w-16" /></td>
                    <td className="px-4 py-3"><Skeleton className="h-4 w-24" /></td>
                    <td className="px-4 py-3"><Skeleton className="h-4 w-20" /></td>
                    <td className="px-4 py-3"><Skeleton className="h-8 w-16 mx-auto" /></td>
                  </tr>
                ))
              ) : paginatedData.length === 0 ? (
                <tr><td colSpan="7" className="text-center py-8 text-[#64748B]">Tidak ada data riwayat hapus.</td></tr>
              ) : (
                paginatedData.map((item, index) => (
                  <motion.tr 
                    key={item.id} 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2, delay: index * 0.05 }}
                    className="border-b border-[#E2E8F0] hover:bg-[#FEF2F2]/50 transition-colors"
                  >
                    <td className="px-4 py-3 font-bold text-[#1E293B]">{item.nama}</td>
                    <td className="px-4 py-3 text-[#64748B]">
                      <div className="flex flex-col text-xs">
                        <span>{item.email || '-'}</span>
                        <span className="font-medium">{item.no_hp || '-'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#64748B]">{formatDateIndonesian(item.tanggal_lahir)}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${item.asal_pendaftaran === 'Online' ? 'bg-blue-50 text-blue-600' : 'bg-orange-50 text-orange-600'}`}>
                        {item.asal_pendaftaran}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#64748B text-xs">
                      {new Date(item.deleted_at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
                    </td>
                    <td className="px-4 py-3 text-[#64748B] text-xs">{item.deleted_by || 'Sistem'}</td>
                    <td className="px-4 py-3 flex gap-2 justify-center">
                      <Button variant="outline" size="sm" onClick={() => setRestoreModal({ open: true, data: item })} className="text-[#10B981] hover:bg-[#ECFDF5] border-[#E2E8F0] h-8 w-8 p-0" title="Pulihkan Data">
                        <Undo2 className="w-4 h-4"/>
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => openDeleteDialog(item)} className="text-[#EF4444] hover:bg-[#FEF2F2] border-[#E2E8F0] h-8 w-8 p-0" title="Hapus Permanen">
                        <Trash2 className="w-4 h-4"/>
                      </Button>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
            </AnimatePresence>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex justify-center items-center mt-6 gap-2">
            <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>Sebelumnya</Button>
            <span className="text-sm font-medium px-4 text-[#1E293B]">Halaman {currentPage} dari {totalPages}</span>
            <Button variant="outline" size="sm" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}>Selanjutnya</Button>
          </div>
        )}
      </SlideUp>

      {/* Restore Modal */}
      <Dialog open={restoreModal.open} onOpenChange={(open) => setRestoreModal({ ...restoreModal, open })}>
        <DialogContent className="max-w-md font-poppins">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-[#10B981]">Pulihkan Data</DialogTitle>
          </DialogHeader>
          <div className="py-4 text-[#1E293B]">
            <p>Apakah Anda yakin ingin memulihkan data pendaftar atas nama <strong>{restoreModal.data?.nama}</strong>?</p>
            <p className="text-sm text-[#64748B] mt-2">Data akan dikembalikan ke daftar pendaftaran aktif.</p>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setRestoreModal({ open: false, data: null })} disabled={isUpdating}>Batal</Button>
            <Button className="bg-[#10B981] hover:bg-[#059669] text-white" onClick={handleRestore} disabled={isUpdating}>
              {isUpdating ? 'Memulihkan...' : 'Pulihkan'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Permanent Delete Modal */}
      <Dialog open={deleteDialog !== null} onOpenChange={(open) => { if (!open) closeDeleteDialog(); }}>
        <DialogContent className="max-w-md font-poppins border-red-200 shadow-red-100/50">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-[#EF4444] flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              Konfirmasi Hapus Permanen
            </DialogTitle>
          </DialogHeader>
          <div className="py-4 text-[#1E293B]">
            <div className="bg-red-50 text-red-800 p-3 rounded-md mb-4 text-sm font-medium">
              Peringatan: Tindakan ini <strong>tidak dapat dibatalkan</strong>! Data akan dihapus dari sistem secara keseluruhan.
            </div>
            <p>Yakin menghapus permanen data pendaftar:</p>
            <div className="mt-2 bg-slate-50 p-3 rounded-md border border-slate-200">
              <p className="font-bold text-slate-800">{deleteDialog?.nama}</p>
              <p className="text-sm text-slate-500">{deleteDialog?.email || deleteDialog?.no_hp || 'Tidak ada kontak'}</p>
            </div>
          </div>
          <DialogFooter className="gap-2 mt-4">
            <Button variant="outline" onClick={closeDeleteDialog} disabled={isUpdating} className="border-slate-300">
              Batal
            </Button>
            <Button className="bg-[#EF4444] hover:bg-[#B91C1C] text-white font-bold" onClick={handlePermanentDelete} disabled={isUpdating}>
              {isUpdating ? (
                 <>
                   <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> Menghapus...
                 </>
              ) : 'Ya, Hapus Permanen'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PSBAdminRiwayatHapusPage;