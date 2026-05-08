import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Users, Clock, CheckCircle, XCircle, FileText, Download, Eye, Edit, Filter, X, Search, Trash2, MessageCircle, AlertTriangle, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { exportToExcel, exportToPDF } from '@/lib/exportUtils';
import { useToast } from '@/components/ui/use-toast';
import { AnimatedCard, FadeIn, SlideUp } from '@/components/ui/AnimationUtilities';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { motion, AnimatePresence } from 'framer-motion';
import { deletePendaftar, updateOnlineRegistrant, updateRegistrantStatus } from '@/services/psbService';
import { formatDateIndonesian } from '@/utils/dateUtils';
import { Link } from 'react-router-dom';
import SendWhatsAppMessageDialog from '@/components/admin/psb/SendWhatsAppMessageDialog';
import RegistrationFormMultiStep from '@/components/RegistrationFormMultiStep';

const PSBAdminDashboardPage = () => {
  const [data, setData] = useState([]);
  const [gelombangList, setGelombangList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({ total: 0, pending: 0, accepted: 0, rejected: 0, mts: 0, mai: 0 });
  const [deletedCount, setDeletedCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [sortConfig, setSortConfig] = useState({ key: 'created_at', direction: 'desc' });
  
  // Pagination States
  const [currentPageOnline, setCurrentPageOnline] = useState(1);
  const [rowsPerPageOnline, setRowsPerPageOnline] = useState(10);
  const [currentPageOffline, setCurrentPageOffline] = useState(1);
  const [rowsPerPageOffline, setRowsPerPageOffline] = useState(10);
  
  const [filters, setFilters] = useState({ jenjang: 'all', status: 'all', gender: 'all', gelombang: 'all' });

  const { toast } = useToast();

  const [detailModal, setDetailModal] = useState({ open: false, data: null });
  const [statusConfirmModal, setStatusConfirmModal] = useState({ open: false, data: null, newStatus: '' });
  const [editModal, setEditModal] = useState({ open: false, data: null });
  const [deleteModal, setDeleteModal] = useState({ open: false, data: null });
  const [waModal, setWaModal] = useState({ open: false, registrant: null });
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    fetchData();
    fetchGelombang();
  }, []);

  const fetchGelombang = async () => {
    try {
      const { data, error } = await supabase.from('psb_gelombang').select('id, nama_gelombang');
      if (error) throw error;
      setGelombangList(data || []);
    } catch (err) {
      console.error('Error fetching gelombang:', err);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data: regs, error: fetchError } = await supabase
        .from('registrations')
        .select(`*, gelombang:psb_gelombang_id(id, nama_gelombang)`)
        .eq('is_deleted', false)
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      setData(regs || []);
      
      const s = { total: 0, pending: 0, accepted: 0, rejected: 0, mts: 0, mai: 0 };
      regs?.forEach(r => {
        s.total++;
        if (r.status === 'Sedang Diproses') s.pending++;
        if (r.status === 'Diterima') s.accepted++;
        if (r.status === 'Tidak Diterima') s.rejected++;
        if (r.jenjang_pendidikan?.includes('MTs')) s.mts++;
        if (r.jenjang_pendidikan?.includes('MA')) s.mai++;
      });
      setStats(s);

      const { count, error: countError } = await supabase
        .from('riwayat_hapus')
        .select('*', { count: 'exact', head: true });
      if (!countError) setDeletedCount(count || 0);

    } catch (err) {
      setError(err.message || "Gagal memuat data pendaftaran.");
      toast({ variant: 'destructive', title: 'Error', description: 'Gagal memuat data.' });
    } finally {
      setLoading(false);
    }
  };

  const executeStatusUpdate = async () => {
    if (!statusConfirmModal.data || !statusConfirmModal.newStatus) return;
    setIsUpdating(true);
    try {
      const result = await updateRegistrantStatus(statusConfirmModal.data.id, statusConfirmModal.newStatus);
      if (!result.success) throw new Error(result.error);
      
      toast({ title: "Berhasil", description: "Status pendaftaran berhasil diubah." });
      setStatusConfirmModal({ open: false, data: null, newStatus: '' });
      fetchData();
    } catch (err) {
      toast({ variant: "destructive", title: "Gagal", description: err.message || "Gagal mengubah status pendaftaran." });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleUpdateRegistrant = async (formData) => {
    setIsUpdating(true);
    try {
      const res = await updateOnlineRegistrant(editModal.data.id, formData);
      if (res.success) {
        toast({ title: "Berhasil", description: "Data pendaftar berhasil diperbarui." });
        setEditModal({ open: false, data: null });
        fetchData();
      } else {
        throw new Error(res.error);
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
      toast({ variant: "destructive", title: "Gagal", description: err.message });
    } finally {
      setIsUpdating(false);
    }
  };

  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
    setSortConfig({ key, direction });
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPageOnline(1);
    setCurrentPageOffline(1);
  };

  // 1. Filter Data
  let filteredData = data.filter(item => {
    const matchSearch = item.nama_santri?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        item.registration_number?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchJenjang = filters.jenjang === 'all' || item.jenjang_pendidikan === filters.jenjang;
    const matchStatus = filters.status === 'all' || item.status === filters.status || (!item.status && filters.status === 'Sedang Diproses');
    const matchGender = filters.gender === 'all' || item.jenis_kelamin === filters.gender;
    const matchGelombang = filters.gelombang === 'all' || item.psb_gelombang_id === filters.gelombang;
    return matchSearch && matchJenjang && matchStatus && matchGender && matchGelombang;
  });

  // 2. Sort Data
  filteredData.sort((a, b) => {
    if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
    if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  // 3. Split by Type
  const onlineRegistrants = filteredData.filter(d => d.tipe_pendaftaran === 'Online');
  const offlineRegistrants = filteredData.filter(d => d.tipe_pendaftaran === 'Offline');

  // 4. Pagination Helper
  const calculatePaginatedData = (dataset, currentPage, rowsPerPage) => {
    const totalPages = Math.max(1, Math.ceil(dataset.length / rowsPerPage));
    const startIndex = (currentPage - 1) * rowsPerPage;
    const endIndex = startIndex + rowsPerPage;
    const paginatedData = dataset.slice(startIndex, endIndex);
    const displayRange = `${dataset.length === 0 ? 0 : startIndex + 1}-${Math.min(endIndex, dataset.length)} dari ${dataset.length}`;
    
    return { totalPages, startIndex, endIndex, paginatedData, displayRange };
  };

  const onlinePagination = calculatePaginatedData(onlineRegistrants, currentPageOnline, rowsPerPageOnline);
  const offlinePagination = calculatePaginatedData(offlineRegistrants, currentPageOffline, rowsPerPageOffline);

  const getPhone = (item) => item.nomor_wa_ayah || item.nomor_wa_ibu || item.nomor_wa_wali;

  const StatusBadge = ({ status }) => {
    if (status === 'Diterima') return <span className="px-2 py-1 rounded-full text-[10px] font-bold border uppercase bg-emerald-50 text-emerald-700 border-emerald-200">{status}</span>;
    if (status === 'Tidak Diterima') return <span className="px-2 py-1 rounded-full text-[10px] font-bold border uppercase bg-rose-50 text-rose-700 border-rose-200">{status}</span>;
    return <span className="px-2 py-1 rounded-full text-[10px] font-bold border uppercase bg-amber-50 text-amber-700 border-amber-200">{status || 'Sedang Diproses'}</span>;
  };

  const renderPaginationControls = (paginationData, currentPage, setCurrentPage) => {
    const { totalPages, displayRange } = paginationData;
    
    // Generate page numbers to display
    const getPageNumbers = () => {
      const pages = [];
      const maxPagesToShow = 5;
      
      if (totalPages <= maxPagesToShow) {
        for (let i = 1; i <= totalPages; i++) pages.push(i);
      } else {
        let startPage = Math.max(1, currentPage - 2);
        let endPage = Math.min(totalPages, currentPage + 2);
        
        if (currentPage <= 3) {
          endPage = maxPagesToShow;
        } else if (currentPage >= totalPages - 2) {
          startPage = totalPages - maxPagesToShow + 1;
        }
        
        for (let i = startPage; i <= endPage; i++) pages.push(i);
      }
      return pages;
    };

    return (
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4 px-2">
        <div className="text-sm text-slate-500 font-medium">
          Menampilkan <span className="font-bold text-slate-700">{displayRange}</span> data
        </div>
        <div className="flex items-center gap-1">
          <Button 
            variant="outline" 
            size="icon"
            className="h-8 w-8" 
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          
          {getPageNumbers().map(pageNum => (
            <Button
              key={pageNum}
              variant={currentPage === pageNum ? "default" : "outline"}
              size="icon"
              className={`h-8 w-8 ${currentPage === pageNum ? 'bg-blue-600 text-white' : 'text-slate-600'}`}
              onClick={() => setCurrentPage(pageNum)}
            >
              {pageNum}
            </Button>
          ))}
          
          <Button 
            variant="outline" 
            size="icon"
            className="h-8 w-8" 
            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  };

  const renderTable = (dataset, paginationData) => (
    <div className="overflow-x-auto rounded-lg border border-[#E2E8F0] shadow-sm">
      <table className="w-full text-sm text-left transition-all">
        <thead className="bg-[#F8FAFC] text-[#1E293B] border-b border-[#E2E8F0]">
          <tr>
            <th className="px-4 py-3 font-semibold cursor-pointer hover:bg-slate-100" onClick={() => requestSort('created_at')}>No</th>
            <th className="px-4 py-3 font-semibold cursor-pointer hover:bg-slate-100" onClick={() => requestSort('registration_number')}>No. Daftar</th>
            <th className="px-4 py-3 font-semibold cursor-pointer hover:bg-slate-100" onClick={() => requestSort('nama_santri')}>Nama Santri</th>
            <th className="px-4 py-3 font-semibold">Tgl Lahir</th>
            <th className="px-4 py-3 font-semibold">Jenjang</th>
            <th className="px-4 py-3 font-semibold text-center">Status</th>
            <th className="px-4 py-3 font-semibold text-center">Aksi</th>
          </tr>
        </thead>
        <AnimatePresence mode="wait">
        <tbody>
          {loading ? (
            Array.from({ length: 5 }).map((_, idx) => (
              <tr key={idx} className="border-b"><td colSpan="7" className="px-4 py-3"><Skeleton className="h-6 w-full" /></td></tr>
            ))
          ) : paginationData.paginatedData.length === 0 ? (
            <tr><td colSpan="7" className="text-center py-8 text-[#64748B]">Tidak ada data yang sesuai filter.</td></tr>
          ) : (
            paginationData.paginatedData.map((item, index) => (
              <motion.tr key={item.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.1, delay: (index % 10) * 0.05 }} className="border-b border-[#E2E8F0] hover:bg-[#F8FAFC]">
                <td className="px-4 py-3">{paginationData.startIndex + index + 1}</td>
                <td className="px-4 py-3 font-mono text-[#3B82F6] font-medium">{item.registration_number}</td>
                <td className="px-4 py-3 font-bold text-[#1E293B]">{item.nama_santri}</td>
                <td className="px-4 py-3 text-[#64748B]">{formatDateIndonesian(item.tanggal_lahir)}</td>
                <td className="px-4 py-3 font-medium text-[#64748B]">{item.jenjang_pendidikan}</td>
                <td className="px-4 py-3 text-center">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-auto p-1 hover:bg-transparent">
                        <StatusBadge status={item.status} /> <ChevronDown className="w-3 h-3 ml-1 text-slate-400" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onClick={() => setStatusConfirmModal({ open: true, data: item, newStatus: 'Sedang Diproses' })}>Sedang Diproses</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setStatusConfirmModal({ open: true, data: item, newStatus: 'Diterima' })}>Diterima</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setStatusConfirmModal({ open: true, data: item, newStatus: 'Tidak Diterima' })}>Tidak Diterima</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
                <td className="px-4 py-3 flex gap-1 justify-center">
                  <Button variant="ghost" size="sm" onClick={() => setWaModal({ open: true, registrant: item })} disabled={!getPhone(item)} className="text-[#25D366] h-8 w-8 p-0 hover:bg-[#DCF8C6]" title="Kirim WhatsApp"><MessageCircle className="w-4 h-4"/></Button>
                  <Button variant="ghost" size="sm" onClick={() => setDetailModal({ open: true, data: item })} className="text-[#3B82F6] h-8 w-8 p-0 hover:bg-[#EFF6FF]"><Eye className="w-4 h-4"/></Button>
                  <Button variant="ghost" size="sm" onClick={() => setEditModal({ open: true, data: item })} className="text-blue-600 h-8 w-8 p-0 hover:bg-blue-50" title="Edit Data"><Edit className="w-4 h-4"/></Button>
                  <Button variant="ghost" size="sm" onClick={() => setDeleteModal({ open: true, data: item })} className="text-[#EF4444] h-8 w-8 p-0 hover:bg-[#FEF2F2]"><Trash2 className="w-4 h-4"/></Button>
                </td>
              </motion.tr>
            ))
          )}
        </tbody>
        </AnimatePresence>
      </table>
    </div>
  );

  return (
    <div className="space-y-6 font-poppins">
      <SlideUp className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-[#0F172A]">Dashboard Pendaftaran PSB</h1>
        <Link to="/psb/admin/riwayat-hapus" className="flex items-center text-sm font-medium text-red-600 hover:text-red-700 bg-red-50 px-3 py-1.5 rounded-full border border-red-100 transition-colors">
          <Trash2 className="w-4 h-4 mr-1.5" /> Riwayat Hapus 
          <span className="ml-1.5 bg-red-100 text-red-700 px-1.5 rounded-full text-xs font-bold">{deletedCount}</span>
        </Link>
      </SlideUp>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Pendaftar', value: stats.total, icon: Users, color: 'blue' },
          { label: 'Menunggu Verifikasi', value: stats.pending, icon: Clock, color: 'orange' },
          { label: 'Diterima', value: stats.accepted, icon: CheckCircle, color: 'green' },
          { label: 'Ditolak', value: stats.rejected, icon: XCircle, color: 'red' },
        ].map((stat, i) => (
          <FadeIn key={stat.label} delay={i * 0.1}>
            <AnimatedCard className="bg-white p-6 rounded-xl shadow-lg border border-[#E2E8F0] flex items-center h-full">
              <div className={`w-12 h-12 rounded-full bg-${stat.color}-100 flex items-center justify-center mr-4`}>
                <stat.icon className={`w-6 h-6 text-${stat.color}-600`} />
              </div>
              <div>
                <p className="text-sm text-[#64748B] font-medium">{stat.label}</p>
                <p className="text-2xl font-bold text-[#1E293B]">{loading ? <Skeleton className="h-8 w-16 mt-1" /> : stat.value}</p>
              </div>
            </AnimatedCard>
          </FadeIn>
        ))}
      </div>

      <SlideUp delay={0.3} className="bg-white rounded-xl shadow-lg border border-[#E2E8F0] p-6">
        <div className="flex flex-col gap-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="lg:col-span-1">
              <Label className="text-xs mb-1.5 block text-[#64748B]">Cari Nama/No. Daftar</Label>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-3 text-[#94A3B8]" />
                <Input placeholder="Ketik pencarian..." value={searchTerm} onChange={(e) => { setSearchTerm(e.target.value); setCurrentPageOnline(1); setCurrentPageOffline(1); }} className="h-10 pl-9 border-slate-300 text-slate-900"/>
              </div>
            </div>
            <div>
              <Label className="text-xs mb-1.5 block text-[#64748B]">Jenjang</Label>
              <Select value={filters.jenjang} onValueChange={(val) => handleFilterChange('jenjang', val)}>
                <SelectTrigger className="h-10 text-slate-900"><SelectValue placeholder="Semua Jenjang" /></SelectTrigger>
                <SelectContent><SelectItem value="all">Semua Jenjang</SelectItem><SelectItem value="MTs (Madrasah Tsanawiyah)">MTs</SelectItem><SelectItem value="Madrasah Aliyah">Madrasah Aliyah</SelectItem></SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs mb-1.5 block text-[#64748B]">Status</Label>
              <Select value={filters.status} onValueChange={(val) => handleFilterChange('status', val)}>
                <SelectTrigger className="h-10 text-slate-900"><SelectValue placeholder="Semua Status" /></SelectTrigger>
                <SelectContent><SelectItem value="all">Semua Status</SelectItem><SelectItem value="Sedang Diproses">Sedang Diproses</SelectItem><SelectItem value="Diterima">Diterima</SelectItem><SelectItem value="Tidak Diterima">Tidak Diterima</SelectItem></SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* PENDAFTARAN ONLINE SECTION */}
        <div className="mt-8 mb-12">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
            <h2 className="text-lg font-bold text-slate-800 border-l-4 border-blue-600 pl-3">
              Pendaftaran Online ({onlineRegistrants.length})
            </h2>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-slate-500 font-medium">Tampilkan:</span>
              <Select 
                value={rowsPerPageOnline.toString()} 
                onValueChange={(val) => { 
                  setRowsPerPageOnline(Number(val)); 
                  setCurrentPageOnline(1); 
                }}
              >
                <SelectTrigger className="w-[80px] h-8 bg-white border-slate-200">
                  <SelectValue placeholder="10" />
                </SelectTrigger>
                <SelectContent>
                  {[10, 30, 50, 100, 150].map(num => (
                    <SelectItem key={`online-${num}`} value={num.toString()}>{num}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {renderTable(onlineRegistrants, onlinePagination)}
          {renderPaginationControls(onlinePagination, currentPageOnline, setCurrentPageOnline)}
        </div>

        <div className="border-t border-slate-200 my-8"></div>

        {/* PENDAFTARAN OFFLINE SECTION */}
        <div className="mt-8 mb-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
            <h2 className="text-lg font-bold text-slate-800 border-l-4 border-emerald-500 pl-3">
              Pendaftaran Offline ({offlineRegistrants.length})
            </h2>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-slate-500 font-medium">Tampilkan:</span>
              <Select 
                value={rowsPerPageOffline.toString()} 
                onValueChange={(val) => { 
                  setRowsPerPageOffline(Number(val)); 
                  setCurrentPageOffline(1); 
                }}
              >
                <SelectTrigger className="w-[80px] h-8 bg-white border-slate-200">
                  <SelectValue placeholder="10" />
                </SelectTrigger>
                <SelectContent>
                  {[10, 30, 50, 100, 150].map(num => (
                    <SelectItem key={`offline-${num}`} value={num.toString()}>{num}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {renderTable(offlineRegistrants, offlinePagination)}
          {renderPaginationControls(offlinePagination, currentPageOffline, setCurrentPageOffline)}
        </div>
      </SlideUp>

      {/* Edit Modal */}
      <Dialog open={editModal.open} onOpenChange={(open) => setEditModal({ ...editModal, open })}>
        <DialogContent className="max-w-4xl p-0 border-none bg-transparent shadow-none">
          {editModal.data && (
            <RegistrationFormMultiStep initialData={editModal.data} onSubmit={handleUpdateRegistrant} isSubmitting={isUpdating} />
          )}
        </DialogContent>
      </Dialog>

      {/* Status Confirm Modal */}
      <Dialog open={statusConfirmModal.open} onOpenChange={(open) => setStatusConfirmModal({ ...statusConfirmModal, open })}>
        <DialogContent className="max-w-md font-poppins">
          <DialogHeader><DialogTitle className="font-bold">Ubah Status Pendaftaran</DialogTitle></DialogHeader>
          <div className="py-4">
            <p>Anda akan mengubah status <strong>{statusConfirmModal.data?.nama_santri}</strong> menjadi <span className="font-bold text-blue-600">{statusConfirmModal.newStatus}</span>.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setStatusConfirmModal({ open: false, data: null, newStatus: '' })}>Batal</Button>
            <Button className="bg-blue-600" onClick={executeStatusUpdate} disabled={isUpdating}>{isUpdating ? 'Menyimpan...' : 'Konfirmasi'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Detail Modal */}
      <Dialog open={detailModal.open} onOpenChange={(open) => setDetailModal({ ...detailModal, open })}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto font-poppins">
          <DialogHeader><DialogTitle className="text-xl font-bold border-b pb-2">Detail Pendaftar</DialogTitle></DialogHeader>
          {detailModal.data && (
            <div className="space-y-4 mt-2">
              <p><strong>Nama:</strong> {detailModal.data.nama_santri}</p>
              <p><strong>Status:</strong> {detailModal.data.status}</p>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Modal */}
      <Dialog open={deleteModal.open} onOpenChange={(open) => setDeleteModal({ ...deleteModal, open })}>
        <DialogContent className="max-w-md font-poppins">
          <DialogHeader><DialogTitle className="text-red-600 flex items-center gap-2"><AlertTriangle className="w-5 h-5"/> Hapus Pendaftar</DialogTitle></DialogHeader>
          <div className="py-4">
            <p>Pindahkan <strong>{deleteModal.data?.nama_santri}</strong> ke riwayat hapus?</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteModal({ open: false, data: null })}>Batal</Button>
            <Button className="bg-red-600 text-white" onClick={handleDelete} disabled={isUpdating}>Hapus</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <SendWhatsAppMessageDialog open={waModal.open} onOpenChange={(open) => setWaModal({ ...waModal, open })} registrant={waModal.registrant} />
    </div>
  );
};

export default PSBAdminDashboardPage;