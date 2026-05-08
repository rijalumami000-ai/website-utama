import React from 'react';
import ModernNavbar from './ModernNavbar';
import { Settings } from 'lucide-react';

const PSBModernNavbar = () => {
  const menuItems = [
    { name: 'Beranda', path: '/psb' },
    { name: 'Informasi', path: '/psb/informasi' },
    { name: 'Pendaftaran', path: '/psb/pendaftaran' },
    { name: 'Cek Status', path: '/psb/cek-status' },
    { name: 'Admin', path: '/psb/admin/login', icon: Settings, tooltip: 'Masuk sebagai Admin' }
  ];

  const ctaButton = {
    text: 'Daftar Sekarang',
    path: '/psb/pendaftaran'
  };

  return (
    <ModernNavbar
      brandName="PSB Al-Hamid"
      brandSub="Penerimaan Santri Baru"
      menuItems={menuItems}
      ctaButton={ctaButton}
      variant="psb"
    />
  );
};

export default PSBModernNavbar;