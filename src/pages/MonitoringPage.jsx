import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Search, FilterX, AlertCircle, Loader2, GraduationCap, ChevronRight, BarChart3, Building2 } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import RegistrantDetailModal from '@/components/RegistrantDetailModal';

const JENJANG_OPTIONS = [
  'MTs (Madrasah Tsanawiyah)',
  'Madrasah Aliyah'
];

const MonitoringPage = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);

  // View State
  const [viewType, setViewType] = useState('Online'); // 'Online' or 'Offline'

  // Modal States
  const [selectedRegistrant, setSelectedRegistrant] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const pageSize = 20;

  // Stats State
  const [stats, setStats] = useState({
    mtsOnline: 0,
    mtsOffline: 0,
    maOnline: 0,
    maOffline: 0,
    mtsTotal: 0,
    maTotal: 0,
    totalOnline: 0,
    totalOffline: 0,
    grandTotal: 0
  });

  // Active Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedJenjang, setSelectedJenjang] = useState('all');

  const filtersRef = useRef({ searchQuery, selectedJenjang, viewType });

  useEffect(() => {
    filtersRef.current = { searchQuery, selectedJenjang, viewType };
  }, [searchQuery, selectedJenjang, viewType]);

  useEffect(() => {
    fetchGlobalStats();
    
    const channel = supabase
      .channel('public:registrations')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'registrations' },
        () => {
          fetchGlobalStats();
          setCurrentPage(1);
          loadData(1, false, filtersRef.current);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    setCurrentPage(1);
    loadData(1, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery, selectedJenjang, viewType]);

  const calculateStatistics = (registrations) => {
    let calculatedStats = {
      mtsOnline: 0,
      mtsOffline: 0,
      maOnline: 0,
      maOffline: 0,
      totalOnline: 0,
      totalOffline: 0,
    };

    registrations.forEach(reg => {
      const jenjang = reg.jenjang_pendidikan || '';
      const tipe = reg.tipe_pendaftaran; 

      // Robust matching to ensure we catch 'Madrasah Aliyah' and 'MTs (Madrasah Tsanawiyah)' correctly
      const isMts = jenjang.includes('MTs') || jenjang.includes('Tsanawiyah');
      const isMa = jenjang.includes('MA') || jenjang.includes('Aliyah') || jenjang === 'Madrasah Aliyah';

      // Increment grand totals first to ensure every record is counted regardless of jenjang
      if (tipe === 'Online') {
        calculatedStats.totalOnline++;
        if (isMts) calculatedStats.mtsOnline++;
        if (isMa) calculatedStats.maOnline++;
      } else if (tipe === 'Offline') {
        calculatedStats.totalOffline++;
        if (isMts) calculatedStats.mtsOffline++;
        if (isMa) calculatedStats.maOffline++;
      }
    });

    // Calculate aggregated totals safely
    const mtsTotal = calculatedStats.mtsOnline + calculatedStats.mtsOffline;
    const maTotal = calculatedStats.maOnline + calculatedStats.maOffline;
    const grandTotal = calculatedStats.totalOnline + calculatedStats.totalOffline;

    return {
      ...calculatedStats,
      mtsTotal,
      maTotal,
      grandTotal
    };
  };

  const fetchGlobalStats = async () => {
    try {
      const { data: allRegs, error: statsError } = await supabase
        .from('registrations')
        .select('tipe_pendaftaran, jenjang_pendidikan')
        .eq('is_deleted', false);

      if (statsError) throw statsError;

      if (allRegs) {
        const newStats = calculateStatistics(allRegs);
        setStats(newStats);
      }
    } catch (err) {
      console.error("Error fetching stats:", err);
    }
  };

  const loadData = async (page, append = false, filtersOverride = null) => {
    if (!append) setLoading(true);
    else setLoadingMore(true);
    setError(null);

    const sq = filtersOverride ? filtersOverride.searchQuery : searchQuery;
    const sj = filtersOverride ? filtersOverride.selectedJenjang : selectedJenjang;
    const vt = filtersOverride ? filtersOverride.viewType : viewType;

    try {
      let query = supabase
        .from('registrations')
        .select('*', { count: 'exact' })
        .eq('is_deleted', false)
        .eq('tipe_pendaftaran', vt)
        .order('created_at', { ascending: false });

      if (sq) {
        const safeQuery = sq.replace(/,/g, ' ');
        query = query.or(`nama_santri.ilike.%${safeQuery}%,registration_number.ilike.%${safeQuery}%`);
      }
      
      if (sj !== 'all') {
        query = query.eq('jenjang_pendidikan', sj);
      }

      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;
      query = query.range(from, to);

      const { data: regs, count, error: fetchError } = await query;

      if (fetchError) throw fetchError;

      if (append) {
        setData(prev => [...prev, ...(regs || [])]);
      } else {
        setData(regs || []);
      }

      setHasMore(regs && regs.length > 0 && (from + regs.length) < count);
    } catch (err) {
      console.error('Error fetching monitoring data:', err);
      setError('Gagal memuat data pendaftar. Silakan coba lagi nanti.');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const handleLoadMore = () => {
    const nextPage = currentPage + 1;
    setCurrentPage(nextPage);
    loadData(nextPage, true);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedJenjang('all');
  };

  const handleCardClick = (registrant) => {
    setSelectedRegistrant(registrant);
    setIsModalOpen(true);
  };

  const StatCard = ({ title, count, icon: Icon, colorClass, delay }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className={`rounded-2xl p-6 ${colorClass} shadow-lg relative overflow-hidden group`}
    >
      <div className="absolute -right-6 -top-6 opacity-20 transform group-hover:scale-110 transition-transform duration-500">
        <Icon className="w-32 h-32" />
      </div>
      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
            <Icon className="w-6 h-6 text-white" />
          </div>
          <p className="text-sm font-semibold text-white/90 uppercase tracking-wider">{title}</p>
        </div>
        <h3 className="text-4xl font-bold text-white tracking-tight">
          {loading && currentPage === 1 ? <Skeleton className="h-10 w-20 bg-white/30" /> : count}
        </h3>
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-slate-50 font-poppins pt-8 pb-20">
      <div className="container mx-auto px-4 max-w-7xl">
        
        {/* Header Section */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center p-3 bg-blue-100 text-blue-600 rounded-full mb-4 shadow-sm">
            <GraduationCap className="w-8 h-8" />
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-3 tracking-tight">
            Live Monitoring Pendaftar
          </h1>
          <p className="text-slate-500 max-w-2xl mx-auto font-medium">
            Pantau data pendaftar Pondok Pesantren Al-Hamid secara real-time
          </p>
        </motion.div>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-xl flex items-center gap-3 mb-8 border border-red-100 shadow-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        {/* View Toggle */}
        <div className="flex justify-center mb-10">
          <div className="bg-white p-1.5 rounded-full shadow-sm border border-slate-200 inline-flex relative">
            <button
              onClick={() => setViewType('Online')}
              className={`relative px-8 py-3 rounded-full text-sm font-bold transition-all duration-300 z-10 flex items-center gap-2 ${
                viewType === 'Online' ? 'text-white' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Pendaftar Online
              <span className={`px-2 py-0.5 rounded-full text-[10px] ${viewType === 'Online' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'}`}>
                {stats.totalOnline}
              </span>
            </button>
            <button
              onClick={() => setViewType('Offline')}
              className={`relative px-8 py-3 rounded-full text-sm font-bold transition-all duration-300 z-10 flex items-center gap-2 ${
                viewType === 'Offline' ? 'text-white' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Pendaftar Offline
              <span className={`px-2 py-0.5 rounded-full text-[10px] ${viewType === 'Offline' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'}`}>
                {stats.totalOffline}
              </span>
            </button>
            
            <div 
              className="absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] bg-blue-600 rounded-full transition-all duration-300 shadow-md"
              style={{ left: viewType === 'Online' ? '6px' : 'calc(50% + 6px)' }}
            />
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <StatCard title="MTs (Madrasah Tsanawiyah)" count={stats.mtsTotal} icon={Building2} colorClass="bg-gradient-to-br from-emerald-500 to-emerald-600" delay={0.1} />
          <StatCard title="Madrasah Aliyah" count={stats.maTotal} icon={GraduationCap} colorClass="bg-gradient-to-br from-indigo-500 to-indigo-600" delay={0.2} />
          <StatCard title="Total Pendaftar" count={stats.grandTotal} icon={Users} colorClass="bg-gradient-to-br from-blue-600 to-blue-700" delay={0.3} />
        </div>

        {/* Detail Button */}
        <div className="flex justify-center mb-10">
          <Button 
            onClick={() => setIsDetailOpen(true)}
            className="bg-slate-800 hover:bg-slate-900 text-white shadow-lg rounded-full px-8 py-6 h-auto text-base font-bold flex items-center gap-3 transition-transform hover:scale-105"
          >
            <BarChart3 className="w-5 h-5" />
            Lihat Detail Pendaftar
          </Button>
        </div>

        {/* Filters Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 mb-8 sticky top-4 z-20"
        >
          <div className="flex flex-col md:flex-row gap-4 items-end md:items-center">
            <div className="w-full md:flex-1 space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pencarian Cepat</label>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-3.5 text-slate-400" />
                <Input 
                  placeholder="Ketik nama atau nomor pendaftaran..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-slate-50/50 border-slate-200 text-slate-900 h-11 focus-visible:ring-blue-600 rounded-xl"
                />
              </div>
            </div>
            
            <div className="w-full md:w-64 space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Jenjang Pendidikan</label>
              <Select value={selectedJenjang} onValueChange={setSelectedJenjang}>
                <SelectTrigger className="bg-slate-50/50 border-slate-200 text-slate-900 h-11 rounded-xl">
                  <SelectValue placeholder="Semua Jenjang" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Jenjang</SelectItem>
                  {JENJANG_OPTIONS.map(j => (
                    <SelectItem key={j} value={j}>{j}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="w-full md:w-auto pb-0">
              <Button 
                variant="outline" 
                onClick={resetFilters}
                className="w-full md:w-auto flex items-center gap-2 border-slate-200 text-slate-600 hover:bg-slate-50 h-11 rounded-xl"
              >
                <FilterX className="w-4 h-4" /> Reset
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Data Cards List */}
        {loading && currentPage === 1 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => (
              <Skeleton key={i} className="h-16 w-full rounded-xl" />
            ))}
          </div>
        ) : data.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 shadow-sm flex flex-col items-center">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4">
              <Search className="w-10 h-10 text-slate-300" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-1">Tidak ada data ditemukan</h3>
            <p className="text-slate-500">Coba sesuaikan filter pencarian Anda atau periksa kembali nanti.</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <AnimatePresence>
                {data.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: (idx % 10) * 0.05 }}
                    onClick={() => handleCardClick(item)}
                    className="bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-200 rounded-xl p-4 cursor-pointer transition-all duration-200 group flex items-center justify-between shadow-sm hover:shadow-md"
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="w-10 h-10 bg-slate-100 group-hover:bg-blue-100 text-slate-500 group-hover:text-blue-600 rounded-full flex items-center justify-center shrink-0 transition-colors">
                        <Users className="w-5 h-5" />
                      </div>
                      <div className="truncate">
                        <h3 className="font-bold text-slate-800 group-hover:text-blue-800 truncate" title={item.nama_santri}>
                          {item.nama_santri}
                        </h3>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-blue-500 shrink-0 transition-colors" />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
            
            {hasMore && (
              <div className="flex justify-center pt-6 pb-8">
                <Button 
                  onClick={handleLoadMore} 
                  disabled={loadingMore}
                  className="bg-blue-600 hover:bg-blue-700 text-white min-w-[240px] h-12 rounded-full font-bold shadow-md hover:shadow-lg transition-all"
                >
                  {loadingMore ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Memuat Data...
                    </>
                  ) : (
                    'Muat Lebih Banyak Data'
                  )}
                </Button>
              </div>
            )}
            
            {!hasMore && data.length > 0 && (
              <div className="text-center text-slate-500 pt-6 pb-8 text-sm font-medium flex items-center justify-center gap-2">
                <div className="h-px bg-slate-200 flex-1 max-w-[100px]"></div>
                Semua data {viewType} telah ditampilkan
                <div className="h-px bg-slate-200 flex-1 max-w-[100px]"></div>
              </div>
            )}
          </div>
        )}

      </div>
      
      <RegistrantDetailModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        registrant={selectedRegistrant} 
      />

      {/* Details Modal */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="sm:max-w-md p-0 overflow-hidden bg-white border-slate-200 rounded-2xl">
          <div className="bg-slate-800 p-6 text-white relative">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold flex items-center gap-2 text-white">
                <BarChart3 className="w-6 h-6 text-blue-400" />
                Rincian Pendaftar
              </DialogTitle>
            </DialogHeader>
            <p className="text-slate-300 text-sm mt-2">Breakdown data pendaftar berdasarkan jenjang dan tipe pendaftaran.</p>
          </div>
          
          <div className="p-6 space-y-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center border-b pb-2 border-slate-100">
                <h4 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-emerald-500" />
                  MTs (Madrasah Tsanawiyah)
                </h4>
                <span className="text-lg font-bold text-slate-800">{stats.mtsTotal}</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
                  <p className="text-sm text-emerald-600 font-semibold mb-1">Online</p>
                  <p className="text-3xl font-bold text-emerald-700">{stats.mtsOnline}</p>
                </div>
                <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
                  <p className="text-sm text-emerald-600 font-semibold mb-1">Offline</p>
                  <p className="text-3xl font-bold text-emerald-700">{stats.mtsOffline}</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center border-b pb-2 border-slate-100">
                <h4 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-indigo-500" />
                  Madrasah Aliyah
                </h4>
                <span className="text-lg font-bold text-slate-800">{stats.maTotal}</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-indigo-50 rounded-xl p-4 border border-indigo-100">
                  <p className="text-sm text-indigo-600 font-semibold mb-1">Online</p>
                  <p className="text-3xl font-bold text-indigo-700">{stats.maOnline}</p>
                </div>
                <div className="bg-indigo-50 rounded-xl p-4 border border-indigo-100">
                  <p className="text-sm text-indigo-600 font-semibold mb-1">Offline</p>
                  <p className="text-3xl font-bold text-indigo-700">{stats.maOffline}</p>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4 mt-2">
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="bg-blue-50 rounded-xl p-3 border border-blue-100 flex justify-between items-center">
                  <span className="text-sm font-semibold text-blue-700">Total Online</span>
                  <span className="text-xl font-bold text-blue-800">{stats.totalOnline}</span>
                </div>
                <div className="bg-slate-100 rounded-xl p-3 border border-slate-200 flex justify-between items-center">
                  <span className="text-sm font-semibold text-slate-600">Total Offline</span>
                  <span className="text-xl font-bold text-slate-700">{stats.totalOffline}</span>
                </div>
              </div>

              <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl p-5 shadow-inner flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-300 font-bold uppercase tracking-wider mb-1">Grand Total</p>
                  <p className="text-sm text-slate-400">Seluruh Pendaftar Aktif</p>
                </div>
                <p className="text-4xl font-black text-white">{stats.grandTotal}</p>
              </div>
            </div>
          </div>
          
          <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
            <Button variant="outline" onClick={() => setIsDetailOpen(false)} className="rounded-full px-6 bg-white hover:bg-slate-100">
              Tutup
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MonitoringPage;