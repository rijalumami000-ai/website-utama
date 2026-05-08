import React, { useState, useEffect } from 'react';
import ModernHeader from './ModernHeader';
import { supabase } from '@/lib/customSupabaseClient';

const PSBHeader = () => {
  const [logoUrl, setLogoUrl] = useState(null);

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
    { name: 'Home', path: '/psb' },
    { name: 'Pendaftaran Online', path: '/psb/pendaftaran' },
    { name: 'Cek Status', path: '/psb/cek-status' },
    { name: 'Tentang PSB', path: '/psb/informasi' },
    { name: 'FAQ', path: '/psb/informasi#faq' },
    { name: 'Contact', path: '/psb/informasi#contact' }
  ];

  const ctaButton = {
    text: 'Daftar Sekarang',
    path: '/psb/pendaftaran'
  };

  return (
    <ModernHeader
      logo={logoUrl}
      brandName="PSB Al-Hamid"
      brandSub="Penerimaan Santri Baru"
      menuItems={menuItems}
      ctaButton={ctaButton}
    />
  );
};

export default PSBHeader;