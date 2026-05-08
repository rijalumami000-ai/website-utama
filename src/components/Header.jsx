import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ModernNavbar from './ModernNavbar';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { LayoutDashboard, LogIn } from 'lucide-react';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import LanguageSwitcher from '@/components/LanguageSwitcher';

const Header = () => {
  const [logoUrl, setLogoUrl] = useState(null);
  const { isAuthenticated } = useAdminAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchLogo = async () => {
      try {
        const { data } = await supabase.from('page_metadata').select('logo_url').eq('page_name', 'home').maybeSingle();
        if (data?.logo_url) setLogoUrl(data.logo_url);
      } catch (err) {
        console.error("Error fetching logo:", err);
      }
    };
    fetchLogo();
  }, []);

  const menuItems = [
    { name: 'Beranda', path: '/' },
    { name: 'Tentang', path: '/tentang' },
    { name: 'Pendidikan', path: '/lembaga' },
    { name: 'Berita', path: '/berita' }
  ];

  const ctaButton = {
    text: 'Hubungi Kami',
    path: '/hubungi-kami'
  };

  const handleAdminClick = () => {
    if (isAuthenticated) {
      navigate('/admin/dashboard');
    } else {
      navigate('/admin/login');
    }
  };

  const extraActions = (
    <div className="flex items-center gap-1.5 md:gap-2">
      <LanguageSwitcher />
      <Button 
        onClick={handleAdminClick} 
        variant="outline" 
        size="icon"
        className="rounded-full w-10 h-10 border-slate-200 dark:border-slate-700 bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        aria-label={isAuthenticated ? "Admin Dashboard" : "Admin Login"}
      >
        {isAuthenticated ? <LayoutDashboard className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
      </Button>
    </div>
  );

  return (
    <ModernNavbar
      logo={logoUrl}
      brandName="Al-Hamid"
      brandSub="Cintamulya"
      menuItems={menuItems}
      ctaButton={ctaButton}
      extraActions={extraActions}
      variant="main"
    />
  );
};

export default Header;