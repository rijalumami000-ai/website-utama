import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Building2, 
  Target, 
  Users, 
  MessageSquare, 
  Image, 
  Layout, 
  GraduationCap,
  Settings
} from 'lucide-react';

const AdminKategoriManagement = () => {
  const cards = [
    { title: 'Profil Pesantren', icon: Building2, path: '/admin/profil-pesantren', desc: 'Kelola sejarah dan profil utama' },
    { title: 'Visi & Misi', icon: Target, path: '/admin/visi-misi', desc: 'Update visi misi pesantren' },
    { title: 'Pengasuh', icon: Users, path: '/admin/pengasuh', desc: 'Data dewan pengasuh' },
    { title: 'Kontak Sosial', icon: MessageSquare, path: '/admin/kontak-sosial', desc: 'Kelola kontak dan medsos' },
    { title: 'Galeri', icon: Image, path: '/admin/galeri', desc: 'Upload foto kegiatan' },
    { title: 'Fasilitas', icon: Layout, path: '/admin/fasilitas', desc: 'Data sarana prasarana' },
    { title: 'Alumni', icon: GraduationCap, path: '/admin/alumni', desc: 'Database alumni' },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Manajemen Kategori & Halaman</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {cards.map((card, idx) => (
          <Link 
            key={idx} 
            to={card.path}
            className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow border border-gray-100 flex flex-col items-center text-center group"
          >
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-4 group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <card.icon className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-gray-900 mb-2">{card.title}</h3>
            <p className="text-sm text-gray-500">{card.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default AdminKategoriManagement;