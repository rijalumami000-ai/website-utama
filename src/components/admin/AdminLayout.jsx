import React, { useState, useRef, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { supabase } from '@/lib/customSupabaseClient';
import { LayoutDashboard, LogOut, Menu, X, Home, Trophy, FileText, Settings, LayoutTemplate, School, BookOpen, Users, MessageSquare, Image as ImageIcon, FolderOpen, Rss, Target, Building2, User, Youtube, ChevronDown, ShieldAlert, BarChart3, Palette } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
const AdminLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [openSubmenus, setOpenSubmenus] = useState({
    pengaturan_umum: false
  });
  const [logoUrl, setLogoUrl] = useState(null);
  const profileMenuRef = useRef(null);
  const {
    logout
  } = useAdminAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };
  useEffect(() => {
    const fetchLogo = async () => {
      try {
        const {
          data
        } = await supabase.from('page_metadata').select('logo_url').limit(1).single();
        if (data && data.logo_url) setLogoUrl(data.logo_url);
      } catch (err) {
        console.error('Error fetching logo:', err);
      }
    };
    fetchLogo();
    const handleClickOutside = event => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  const toggleSubmenu = key => setOpenSubmenus(prev => ({
    ...prev,
    [key]: !prev[key]
  }));
  const menuGroups = [{
    title: "DASHBOARD",
    items: [{
      name: 'Dashboard',
      path: '/admin/dashboard',
      icon: LayoutDashboard
    }]
  }, {
    title: "MANAJEMEN KONTEN",
    items: [{
      name: 'Profil Pesantren',
      path: '/admin/profil-pesantren',
      icon: LayoutTemplate
    }, {
      name: 'Visi Misi',
      path: '/admin/visi-misi',
      icon: Target
    }, {
      name: 'Pengasuh',
      path: '/admin/pengasuh',
      icon: Users
    }, {
      name: 'Kontak & Sosmed',
      path: '/admin/kontak-sosmed',
      icon: MessageSquare
    }, {
      name: 'Kotak Saran',
      path: '/admin/saran',
      icon: MessageSquare
    }, {
      name: 'Kategori Galeri',
      path: '/admin/galeri/kategori',
      icon: FolderOpen
    }, {
      name: 'Foto Galeri',
      path: '/admin/galeri-foto',
      icon: ImageIcon
    }, {
      name: 'Manajemen Video',
      path: '/admin/video',
      icon: Youtube
    }, {
      name: 'Fasilitas',
      path: '/admin/fasilitas',
      icon: Building2
    }, {
      name: 'Berita & Kegiatan',
      path: '/admin/berita/setting',
      icon: Rss
    }, {
      name: 'Data Alumni',
      path: '/admin/alumni',
      icon: Trophy
    }, {
      name: 'Testimonial',
      path: '/admin/testimonial',
      icon: MessageSquare
    }, {
      name: 'Data Prestasi',
      path: '/admin/prestasi',
      icon: Trophy
    }]
  }, {
    title: "SETTING LEMBAGA",
    items: [{
      name: 'Lembaga Formal',
      path: '/admin/lembaga-formal',
      icon: School
    }, {
      name: 'Pend. Non-Formal',
      path: '/admin/pendidikan-nonformal',
      icon: BookOpen
    }, {
      name: 'Guru Diniyah',
      path: '/admin/guru-diniyah',
      icon: Users
    }, {
      name: 'Guru PMQ',
      path: '/admin/guru-pmq',
      icon: Users
    }, {
      name: 'Manajemen Brosur',
      path: '/admin/brosur',
      icon: FileText
    }, {
      name: 'Gambar Kartu Lembaga',
      path: '/admin/lembaga-images',
      icon: ImageIcon
    }]
  }, {
    title: "PENGATURAN",
    items: [{
      name: 'Pengaturan Umum',
      icon: Settings,
      id: 'pengaturan_umum',
      submenu: [{
        name: 'Logo Pondok',
        path: '/admin/logo-settings',
        icon: Settings
      }, {
        name: 'Pengaturan Branding',
        path: '/admin/branding-settings',
        icon: Palette
      }, {
        name: 'Security Logs',
        path: '/admin/security-logs',
        icon: ShieldAlert
      }, {
        name: 'Analytics',
        path: '/admin/analytics',
        icon: BarChart3
      }, {
        name: 'SEO Dashboard',
        path: '/admin/seo',
        icon: BarChart3
      }]
    }]
  }];
  const SidebarContent = () => <div className="flex flex-col h-full bg-slate-900 text-white shadow-xl">
      <div className="p-6 border-b border-slate-800 bg-slate-950 flex-shrink-0">
        <h2 className="text-xl font-bold tracking-tight">Admin Pages</h2>
        <p className="text-slate-400 text-xs mt-1">Al-Hamid Cintamulya</p>
      </div>
      <nav className="flex-1 p-4 space-y-6 overflow-y-auto custom-scrollbar">
        {menuGroups.map((group, groupIdx) => <div key={groupIdx} className="space-y-3">
            <h3 className="text-xs font-bold text-slate-500 px-4 uppercase tracking-wider">{group.title}</h3>
            <div className="space-y-1 bg-slate-800/50 rounded-xl p-2 border border-slate-800/50">
              {group.items.map(item => {
            if (item.submenu) {
              const isAnySubActive = item.submenu.some(sub => location.pathname === sub.path);
              const isOpen = openSubmenus[item.id] || isAnySubActive;
              return <div key={item.id} className="space-y-1">
                      <button onClick={() => toggleSubmenu(item.id)} className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all duration-200 group ${isAnySubActive && !isOpen ? 'bg-blue-600/20 text-blue-400 font-bold' : 'text-slate-300 hover:bg-slate-700 hover:text-white'}`}>
                        <div className="flex items-center space-x-3">
                          <item.icon className="w-[18px] h-[18px] flex-shrink-0" />
                          <span className="text-sm font-medium">{item.name}</span>
                        </div>
                        <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && <motion.div initial={{
                    height: 0,
                    opacity: 0
                  }} animate={{
                    height: 'auto',
                    opacity: 1
                  }} exit={{
                    height: 0,
                    opacity: 0
                  }} className="overflow-hidden">
                            <div className="pl-6 pr-2 py-1 space-y-1">
                              {item.submenu.map(sub => {
                        const isSubActive = location.pathname === sub.path;
                        const SubIcon = sub.icon || Settings;
                        return <Link key={sub.path} to={sub.path} onClick={() => setIsSidebarOpen(false)} className={`flex items-center space-x-3 px-4 py-2 rounded-lg transition-all duration-200 ${isSubActive ? 'bg-blue-600 text-white shadow-md font-bold' : 'text-slate-400 hover:bg-slate-700 hover:text-white'}`}>
                                    <SubIcon className="w-[18px] h-[18px]" />
                                    <span className="text-sm">{sub.name}</span>
                                  </Link>;
                      })}
                            </div>
                          </motion.div>}
                      </AnimatePresence>
                    </div>;
            }
            const Icon = item.icon;
            const isActive = location.pathname === item.path || item.path === '/admin/berita/setting' && location.pathname.startsWith('/admin/berita') || item.path === '/admin/berita/setting' && location.pathname.startsWith('/admin/kegiatan');
            return <Link key={item.path} to={item.path} onClick={() => setIsSidebarOpen(false)} className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${isActive ? 'bg-blue-600 text-white shadow-md font-bold' : 'text-slate-300 hover:bg-slate-700 hover:text-white'}`}>
                    <Icon className={`w-[18px] h-[18px] flex-shrink-0 transition-transform group-hover:scale-110 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'}`} />
                    <span className="text-sm font-medium">{item.name}</span>
                  </Link>;
          })}
            </div>
          </div>)}
      </nav>
    </div>;
  return <div className="min-h-screen bg-gray-50 flex font-poppins">
      {isSidebarOpen && <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden" onClick={() => setIsSidebarOpen(false)} />}
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-72 transform transition-transform duration-300 ease-in-out flex flex-col ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <SidebarContent />
      </aside>
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        <header className="bg-white shadow-sm h-16 flex items-center justify-between px-4 lg:px-8 border-b border-slate-200 z-30 sticky top-0">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
              {isSidebarOpen ? <X /> : <Menu />}
            </Button>
          </div>
          <div className="flex items-center space-x-4">
            <motion.div initial={{
            opacity: 0,
            x: 20
          }} animate={{
            opacity: 1,
            x: 0
          }} transition={{
            duration: 0.5
          }}>
              <Button onClick={() => navigate('/')} variant="outline" className="hidden sm:flex border-blue-200 text-blue-700 hover:bg-blue-50 hover:text-blue-800">
                <Home className="w-4 h-4 mr-2" /> Lihat Website
              </Button>
            </motion.div>
            <div className="h-8 w-px bg-slate-200 mx-1 hidden sm:block"></div>
            <div className="relative" ref={profileMenuRef}>
              <button onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)} className="w-11 h-11 bg-white rounded-full flex items-center justify-center hover:scale-105 hover:shadow-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 border-2 border-[#E2E8F0] overflow-hidden">
                {logoUrl ? <img src={logoUrl} alt="Logo" className="w-9 h-9 object-contain" /> : <User className="w-5 h-5 text-slate-700" />}
              </button>
              <AnimatePresence>
                {isProfileMenuOpen && <motion.div initial={{
                opacity: 0,
                y: 10,
                scale: 0.95
              }} animate={{
                opacity: 1,
                y: 0,
                scale: 1
              }} exit={{
                opacity: 0,
                y: 10,
                scale: 0.95
              }} className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-slate-100 py-2 z-50">
                    <button onClick={() => {
                  setIsProfileMenuOpen(false);
                  handleLogout();
                }} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors font-medium">
                      <LogOut className="w-4 h-4 text-red-500" /> Keluar
                    </button>
                  </motion.div>}
              </AnimatePresence>
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>;
};
export default AdminLayout;