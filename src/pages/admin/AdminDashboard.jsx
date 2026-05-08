import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Newspaper, Calendar, Users, Eye, ExternalLink, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAnalytics } from '@/hooks/useAnalytics';
import { motion, AnimatePresence } from 'framer-motion';
const AdminDashboard = () => {
  const [stats, setStats] = useState({
    berita: 0,
    kegiatan: 0
  });
  const [loading, setLoading] = useState(true);
  const {
    data: analyticsData,
    subscribeToAnalytics
  } = useAnalytics();
  useEffect(() => {
    const unsubscribe = subscribeToAnalytics();
    fetchStats();
    return () => {
      unsubscribe();
    };
  }, []);
  const fetchStats = async () => {
    try {
      const {
        count: beritaCount
      } = await supabase.from('berita').select('*', {
        count: 'exact',
        head: true
      });
      const {
        count: kegiatanCount
      } = await supabase.from('kegiatan').select('*', {
        count: 'exact',
        head: true
      });
      setStats({
        berita: beritaCount || 0,
        kegiatan: kegiatanCount || 0
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };
  const StatCard = ({
    title,
    value,
    icon: Icon,
    color,
    link,
    linkText
  }) => <motion.div initial={{
    opacity: 0,
    y: 20
  }} animate={{
    opacity: 1,
    y: 0
  }} className="bg-white px-3 py-3 sm:px-4 sm:py-4 md:px-5 md:py-5 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 relative overflow-hidden h-auto flex flex-col justify-between">
      <div className={`absolute top-0 right-0 w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 ${color} opacity-10 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110`}></div>
      
      <div className="flex items-center justify-between mb-2 sm:mb-3 md:mb-4 relative z-10">
        <div className={`p-2 sm:p-2.5 md:p-3 rounded-lg ${color} shadow-sm`}>
          <Icon className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-white" />
        </div>
        <AnimatePresence mode="wait">
          <motion.span key={value} initial={{
          opacity: 0,
          y: -10
        }} animate={{
          opacity: 1,
          y: 0
        }} exit={{
          opacity: 0,
          y: 10
        }} className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900">
            {loading ? '...' : value.toLocaleString()}
          </motion.span>
        </AnimatePresence>
      </div>
      
      <h3 className="text-gray-500 text-xs sm:text-sm md:text-base font-medium mb-2 sm:mb-3 md:mb-4 relative z-10 line-clamp-1">{title}</h3>
      
      {link && <Link to={link} className="text-blue-600 hover:text-blue-700 text-[10px] sm:text-xs md:text-sm font-medium inline-flex items-center relative z-10 hover:translate-x-1 transition-transform mt-auto">
          {linkText} →
        </Link>}
    </motion.div>;
  return <div className="px-4 py-6 sm:px-6 md:px-8 space-y-6 sm:space-y-8 font-poppins">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900">Dashboard Overview</h1>
        <div className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-[10px] sm:text-xs font-semibold animate-pulse">
          Live Updates Active
        </div>
      </div>
      
      {/* Updated Grid Layout */}
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5 lg:gap-6">
        <StatCard title="Total Views" value={analyticsData.page_views} icon={Eye} color="bg-gradient-to-br from-green-400 to-green-600" />
        <StatCard title="Pengunjung" value={analyticsData.visitor_count} icon={Users} color="bg-gradient-to-br from-orange-400 to-orange-600" />
        <StatCard title="Total Berita" value={stats.berita} icon={Newspaper} color="bg-gradient-to-br from-blue-400 to-blue-600" link="/admin/berita/list" linkText="Kelola" />
        <StatCard title="Total Kegiatan" value={stats.kegiatan} icon={Calendar} color="bg-gradient-to-br from-purple-400 to-purple-600" link="/admin/kegiatan/list" linkText="Kelola" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mt-6 sm:mt-8">
        <div className="bg-white p-4 sm:p-6 rounded-xl shadow-md border border-gray-100">
          <h2 className="text-sm sm:text-base md:text-lg font-bold text-gray-900 mb-4">Aksi Cepat</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <Link to="/admin/berita/list" className="p-3 sm:p-4 bg-blue-50 rounded-lg text-blue-700 font-medium hover:bg-blue-100 transition-colors text-center border border-blue-100 text-xs sm:text-sm">
              + Berita Baru
            </Link>
            <Link to="/admin/kegiatan/list" className="p-3 sm:p-4 bg-purple-50 rounded-lg text-purple-700 font-medium hover:bg-purple-100 transition-colors text-center border border-purple-100 text-xs sm:text-sm">
              + Kegiatan Baru
            </Link>
          </div>
        </div>

        <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-4 sm:p-6 rounded-xl shadow-md text-white">
          <h2 className="text-sm sm:text-base md:text-lg font-bold mb-2 flex items-center gap-2">
            <Info className="w-4 h-4 sm:w-5 sm:h-5 text-blue-400" /> Pengumuman Sistem
          </h2>
          <p className="text-slate-300 text-xs sm:text-sm mb-4 sm:mb-6 leading-relaxed">Manajemen Pendaftaran Santri Baru (PSB) kini memiliki panel admin khusus yang terpisah.</p>
          
          <Link to="/psb/admin/login" className="inline-flex items-center px-3 py-2 sm:px-4 sm:py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium text-xs sm:text-sm">
            Panel Admin PSB <ExternalLink className="w-3 h-3 sm:w-4 sm:h-4 ml-2" />
          </Link>
        </div>
      </div>
    </div>;
};
export default AdminDashboard;