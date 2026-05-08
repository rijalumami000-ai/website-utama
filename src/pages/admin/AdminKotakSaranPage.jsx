import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Trash2, Eye, Search, MessageSquare, Phone, Clock, RefreshCcw, X, MailOpen, Mail, Archive, ChevronLeft, ChevronRight } from 'lucide-react';

const AdminKotakSaranPage = () => {
  const [sarans, setSarans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSaran, setSelectedSaran] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const { toast } = useToast();

  const fetchSarans = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('kotak_saran')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setSarans(data || []);
    } catch (err) {
      console.error(err);
      toast({ variant: 'destructive', title: 'Error', description: 'Gagal memuat data saran' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSarans();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('Yakin ingin menghapus saran ini?')) {
      try {
        const { error } = await supabase.from('kotak_saran').delete().eq('id', id);
        if (error) throw error;
        toast({ title: 'Berhasil', description: 'Saran berhasil dihapus' });
        setSarans(sarans.filter(s => s.id !== id));
        if (selectedSaran?.id === id) setSelectedSaran(null);
      } catch (err) {
        toast({ variant: 'destructive', title: 'Gagal', description: err.message });
      }
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const { error } = await supabase.from('kotak_saran').update({ status }).eq('id', id);
      if (error) throw error;
      
      setSarans(sarans.map(s => s.id === id ? { ...s, status } : s));
      if (selectedSaran?.id === id) {
        setSelectedSaran({ ...selectedSaran, status });
      }
      toast({ title: 'Berhasil', description: `Status diubah menjadi ${status}` });
    } catch (err) {
      toast({ variant: 'destructive', title: 'Gagal', description: err.message });
    }
  };

  const filteredSarans = sarans.filter(s => {
    const matchStatus = filterStatus === 'all' || s.status === filterStatus;
    const searchLower = searchQuery.toLowerCase();
    const namaDisplay = s.nama === 'Nama Saya' ? s.nama_custom : s.nama;
    const matchSearch = 
      namaDisplay?.toLowerCase().includes(searchLower) || 
      s.saran?.toLowerCase().includes(searchLower) ||
      s.whatsapp?.toLowerCase().includes(searchLower);
    return matchStatus && matchSearch;
  });

  const totalPages = Math.ceil(filteredSarans.length / itemsPerPage);
  const currentItems = filteredSarans.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [filterStatus, searchQuery]);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'baru': return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700 border border-blue-200 flex items-center gap-1 w-max"><Mail className="w-3 h-3"/> Baru</span>;
      case 'dibaca': return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200 flex items-center gap-1 w-max"><MailOpen className="w-3 h-3"/> Dibaca</span>;
      case 'ditanggapi': return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 border border-green-200 flex items-center gap-1 w-max"><MessageSquare className="w-3 h-3"/> Ditanggapi</span>;
      case 'diarsipkan': return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200 flex items-center gap-1 w-max"><Archive className="w-3 h-3"/> Diarsipkan</span>;
      default: return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">{status}</span>;
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2 text-gray-900">
            <MessageSquare className="text-blue-600 w-7 h-7" /> 
            Manajemen Kotak Saran
          </h1>
          <p className="text-sm text-gray-500 mt-1">Kelola masukan, kritik, dan saran dari pengunjung</p>
        </div>
        <Button onClick={fetchSarans} variant="outline" size="sm" className="w-full md:w-auto">
          <RefreshCcw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} /> Refresh Data
        </Button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row gap-4 justify-between bg-gray-50">
          <div className="relative max-w-md w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input 
              placeholder="Cari nama, WA, atau isi saran..." 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-9 bg-white rounded-lg"
            />
          </div>
          <div className="flex items-center gap-2">
            <select 
              value={filterStatus} 
              onChange={e => setFilterStatus(e.target.value)}
              className="bg-white border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-blue-500 focus:border-blue-500 outline-none shadow-sm"
            >
              <option value="all">Semua Status</option>
              <option value="baru">Pending / Baru</option>
              <option value="dibaca">Dibaca</option>
              <option value="ditanggapi">Ditanggapi</option>
              <option value="diarsipkan">Diarsipkan</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="p-12 flex justify-center"><Loader2 className="animate-spin text-blue-600 w-8 h-8" /></div>
        ) : filteredSarans.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <MessageSquare className="w-12 h-12 mx-auto text-gray-300 mb-3" />
            <p>Tidak ada saran yang ditemukan.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white border-b text-sm">
                  <th className="p-4 font-semibold text-gray-600">Pengirim</th>
                  <th className="p-4 font-semibold text-gray-600">WhatsApp</th>
                  <th className="p-4 font-semibold text-gray-600">Saran (Preview)</th>
                  <th className="p-4 font-semibold text-gray-600">Tanggal</th>
                  <th className="p-4 font-semibold text-gray-600">Status</th>
                  <th className="p-4 font-semibold text-gray-600 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {currentItems.map(item => {
                  const namaDisplay = item.nama === 'Nama Saya' ? item.nama_custom : item.nama;
                  return (
                    <tr key={item.id} className={`border-b hover:bg-blue-50/50 transition-colors ${item.status === 'baru' ? 'bg-blue-50/20 font-medium' : ''}`}>
                      <td className="p-4 text-gray-900 whitespace-nowrap">
                        {namaDisplay}
                        {item.status === 'baru' && <span className="ml-2 w-2 h-2 rounded-full bg-blue-500 inline-block" title="Saran Baru"></span>}
                      </td>
                      <td className="p-4 text-gray-600 whitespace-nowrap">{item.whatsapp || '-'}</td>
                      <td className="p-4 text-gray-600 max-w-[250px] truncate" title={item.saran}>{item.saran}</td>
                      <td className="p-4 text-gray-500 whitespace-nowrap">{new Date(item.created_at).toLocaleDateString('id-ID', {day:'numeric', month:'short', year:'numeric'})}</td>
                      <td className="p-4">{getStatusBadge(item.status)}</td>
                      <td className="p-4 text-right whitespace-nowrap space-x-1">
                        <Button variant="ghost" size="sm" onClick={() => { setSelectedSaran(item); if(item.status === 'baru') updateStatus(item.id, 'dibaca'); }} className="text-blue-600 hover:text-blue-700 hover:bg-blue-50" title="Lihat Detail">
                          <Eye className="w-4 h-4" />
                        </Button>
                        {item.status !== 'diarsipkan' && (
                          <Button variant="ghost" size="sm" onClick={() => updateStatus(item.id, 'diarsipkan')} className="text-slate-600 hover:text-slate-700 hover:bg-slate-100" title="Arsipkan">
                            <Archive className="w-4 h-4" />
                          </Button>
                        )}
                        <Button variant="ghost" size="sm" onClick={() => handleDelete(item.id)} className="text-red-600 hover:text-red-700 hover:bg-red-50" title="Hapus">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            
            {/* Pagination */}
            {totalPages > 1 && (
              <div className="p-4 border-t flex items-center justify-between bg-gray-50 text-sm">
                <span className="text-gray-500">
                  Menampilkan {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, filteredSarans.length)} dari {filteredSarans.length} saran
                </span>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedSaran && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between p-5 border-b bg-gray-50">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2"><MessageSquare className="w-5 h-5 text-blue-600"/> Detail Saran</h2>
              <button onClick={() => setSelectedSaran(null)} className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-200 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto custom-scrollbar flex-grow">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6 bg-gray-50 p-5 rounded-xl border border-gray-100">
                <div>
                  <p className="text-xs text-gray-500 mb-1 font-medium uppercase tracking-wider">Pengirim</p>
                  <p className="font-semibold text-gray-900">{selectedSaran.nama === 'Nama Saya' ? selectedSaran.nama_custom : selectedSaran.nama}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1 font-medium uppercase tracking-wider">Status</p>
                  <select 
                    value={selectedSaran.status}
                    onChange={(e) => updateStatus(selectedSaran.id, e.target.value)}
                    className="bg-white border border-gray-200 rounded px-3 py-1.5 text-sm font-medium focus:ring-blue-500 w-full md:w-auto outline-none"
                  >
                    <option value="baru">Baru</option>
                    <option value="dibaca">Dibaca</option>
                    <option value="ditanggapi">Ditanggapi</option>
                    <option value="diarsipkan">Diarsipkan</option>
                  </select>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1 font-medium uppercase tracking-wider flex items-center gap-1"><Phone className="w-3 h-3"/> WhatsApp</p>
                  {selectedSaran.whatsapp ? (
                    <a href={`https://wa.me/${selectedSaran.whatsapp.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline font-medium flex items-center gap-1">
                      {selectedSaran.whatsapp}
                    </a>
                  ) : <span className="text-gray-400 italic">Tidak dicantumkan</span>}
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1 font-medium uppercase tracking-wider flex items-center gap-1"><Clock className="w-3 h-3"/> Dikirim Pada</p>
                  <p className="text-gray-900 text-sm">{new Date(selectedSaran.created_at).toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'short' })}</p>
                </div>
              </div>

              <div>
                <p className="text-sm font-bold text-gray-800 mb-3 border-b pb-2">Isi Saran / Masukan:</p>
                <div className="bg-white border border-gray-200 rounded-xl p-5 text-gray-700 whitespace-pre-wrap leading-relaxed shadow-sm">
                  {selectedSaran.saran}
                </div>
              </div>
            </div>

            <div className="p-5 border-t bg-gray-50 flex justify-between items-center mt-auto">
              <Button variant="outline" className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200" onClick={() => { handleDelete(selectedSaran.id); }}>
                <Trash2 className="w-4 h-4 mr-2" /> Hapus Saran
              </Button>
              <div className="flex gap-2">
                {selectedSaran.status !== 'diarsipkan' && (
                  <Button variant="outline" onClick={() => updateStatus(selectedSaran.id, 'diarsipkan')}>Arsipkan</Button>
                )}
                <Button onClick={() => setSelectedSaran(null)} className="bg-gray-800 hover:bg-gray-900 text-white">Tutup</Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminKotakSaranPage;