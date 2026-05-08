import React, { useState, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutDashboard, Users, UserPlus, BarChart3, Settings, Trash2, LogOut, Menu, X, ArrowLeft, Info, MessageSquare, Image as ImageIcon } from 'lucide-react';
import { usePSBAdminAuth } from '@/contexts/PSBAdminAuthContext';
import { supabase } from '@/lib/customSupabaseClient';
import BadgeCount from '@/components/BadgeCount';
import { useRegistrantCounts } from '@/hooks/useRegistrantCounts';

const PSBAdminLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = usePSBAdminAuth();
  const { onlineCount, offlineCount } = useRegistrantCounts();

  const navItems = [
    { name: 'Dashboard', path: '/psb/admin/dashboard', icon: LayoutDashboard },
    { name: 'Pendaftaran Online', path: '/psb/admin/dashboard', icon: Users, badge: onlineCount },
    { name: 'Pendaftaran Offline', path: '/psb/admin/offline', icon: UserPlus, badge: offlineCount },
    { name: 'Statistik', path: '/psb/admin/statistik', icon: BarChart3 },
    { name: 'Setting Gelombang', path: '/psb/admin/gelombang', icon: Settings },
    { name: 'Informasi PSB', path: '/psb/admin/informasi', icon: Info },
    { name: 'Pengaturan Home', path: '/psb/admin/home-settings', icon: ImageIcon },
    { name: 'Template Pesan', path: '/psb/admin/message-templates', icon: MessageSquare },
    { name: 'Riwayat Hapus', path: '/psb/admin/riwayat-hapus', icon: Trash2 },
  ];

  const handleLogout = () => {
    logout();
    navigate('/psb/admin/login');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex font-poppins">
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      <motion.aside
        className={`fixed inset-y-0 left-0 bg-[#0F172A] text-white w-64 z-50 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:flex-shrink-0 flex flex-col ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 flex items-center justify-between px-4 bg-[#1E293B]">
          <span className="font-bold text-lg text-white flex items-center gap-2">
             <div className="w-8 h-8 bg-[#3B82F6] text-white rounded-lg flex items-center justify-center font-bold text-sm">A</div>
             Admin PSB
          </span>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-white/70 hover:text-white">
            <X className="w-6 h-6" />
          </button>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path || (item.path === '/psb/admin/dashboard' && location.pathname === '/psb/admin');
            return (
              <Link
                key={item.name}
                to={item.path}
                onClick={() => setIsSidebarOpen(false)}
                className={`flex items-center justify-between px-4 py-3 rounded-lg transition-all duration-200 ${
                  isActive ? 'bg-[#3B82F6] text-white font-medium shadow-md' : 'text-gray-400 hover:bg-[#1E293B] hover:text-white'
                }`}
              >
                <div className="flex items-center">
                  <Icon className="w-5 h-5 mr-3" />
                  {item.name}
                </div>
                {item.badge !== undefined && <BadgeCount count={item.badge} />}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 bg-[#1E293B] space-y-2">
          <Link
            to="/psb"
            className="flex items-center px-4 py-2 text-sm text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Home PSB
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center w-full px-4 py-2 text-sm text-[#EF4444] hover:text-white hover:bg-[#EF4444] rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </button>
        </div>
      </motion.aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white shadow-sm flex items-center justify-between px-4 lg:px-8 z-10 border-b border-[#E2E8F0]">
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="lg:hidden text-gray-600 hover:text-[#0F172A]"
          >
            <Menu className="w-6 h-6" />
          </button>
          <div className="ml-auto flex items-center">
            <span className="text-sm font-medium text-[#1E293B] bg-[#F8FAFC] px-4 py-2 rounded-full border border-[#E2E8F0]">Admin Al-Hamid</span>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default PSBAdminLayout;