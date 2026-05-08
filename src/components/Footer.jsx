import React from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Facebook, Instagram, Youtube } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { useExternalLinkTracking } from '@/hooks/useAnalyticsEvents';

const Footer = () => {
  const { toast } = useToast();
  const trackExternalLink = useExternalLinkTracking();

  const handleSocialClick = (platform, url) => {
    trackExternalLink(url || platform);
    toast({
      title: "🚧 Media Sosial",
      description: `Link ${platform} akan segera tersedia. Terima kasih!`
    });
  };

  return (
    <footer className="bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 dark:from-[#111111] dark:via-[#1a1a1a] dark:to-[#222222] text-white pt-16 pb-8 mb-16 md:mb-0 transition-colors duration-300">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
            <h3 className="text-xl font-bold mb-4 text-white">Pondok Pesantren Al-Hamid Cintamulya</h3>
            <p className="text-blue-100 dark:text-gray-400 leading-relaxed mb-4 text-sm">
              Membentuk generasi Qur'ani yang berakhlaqul karimah, cerdas, dan mandiri dalam menghadapi tantangan zaman.
            </p>
            <div className="flex space-x-4">
              <button onClick={() => handleSocialClick('Facebook')} className="w-8 h-8 bg-white/10 dark:bg-white/5 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/20 dark:hover:bg-white/10 transition-all">
                <Facebook className="w-4 h-4 text-white" />
              </button>
              <button onClick={() => handleSocialClick('Instagram')} className="w-8 h-8 bg-white/10 dark:bg-white/5 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/20 dark:hover:bg-white/10 transition-all">
                <Instagram className="w-4 h-4 text-white" />
              </button>
              <button onClick={() => handleSocialClick('YouTube')} className="w-8 h-8 bg-white/10 dark:bg-white/5 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/20 dark:hover:bg-white/10 transition-all">
                <Youtube className="w-4 h-4 text-white" />
              </button>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.1 }}>
            <h3 className="text-lg font-bold mb-4 text-white">Akses Cepat</h3>
            <ul className="space-y-2 text-sm">
              <li><a href="/" className="text-blue-200 dark:text-gray-400 hover:text-white transition-colors">Beranda</a></li>
              <li><a href="/lembaga/mts-ma" className="text-blue-200 dark:text-gray-400 hover:text-white transition-colors">Lembaga Formal</a></li>
              <li><a href="/pendidikan/diniyah" className="text-blue-200 dark:text-gray-400 hover:text-white transition-colors">Madrasah Diniyah</a></li>
              <li><a href="/hubungi-kami" className="text-blue-200 dark:text-gray-400 hover:text-white transition-colors">Hubungi Kami</a></li>
              <li><a href="/kotak-saran" className="text-blue-200 dark:text-gray-400 hover:text-white transition-colors">Kotak Saran</a></li>
            </ul>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.2 }}>
            <h3 className="text-lg font-bold mb-4 text-white">Program Kami</h3>
            <ul className="space-y-2 text-sm">
              <li className="text-blue-200 dark:text-gray-400">Tahfidz Al-Qur'an</li>
              <li className="text-blue-200 dark:text-gray-400">Kajian Kitab Kuning</li>
              <li className="text-blue-200 dark:text-gray-400">Bahasa Arab & Inggris</li>
              <li className="text-blue-200 dark:text-gray-400">Ekstrakurikuler</li>
            </ul>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.3 }}>
            <h3 className="text-lg font-bold mb-4 text-white">Kontak</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start">
                <MapPin className="w-4 h-4 mr-3 mt-1 flex-shrink-0 text-blue-300 dark:text-gray-500" />
                <span className="text-blue-100 dark:text-gray-400">Jl. S. Parman No 07 Desa Cintamulya Kec. Candipuro Kab. Lampung Selatan</span>
              </li>
              <li className="flex items-center">
                <Phone className="w-4 h-4 mr-3 flex-shrink-0 text-blue-300 dark:text-gray-500" />
                <span className="text-blue-100 dark:text-gray-400">+62 813 6138 0022</span>
              </li>
              <li className="flex items-center">
                <Mail className="w-4 h-4 mr-3 flex-shrink-0 text-blue-300 dark:text-gray-500" />
                <span className="text-blue-100 dark:text-gray-400">alhamidcintamulyaa@gmail.com</span>
              </li>
            </ul>
          </motion.div>
        </div>

        <div className="border-t border-white/10 pt-8 text-center text-xs text-blue-300 dark:text-gray-500">
          <p>&copy; {new Date().getFullYear()} Pondok Pesantren Al-Hamid Cintamulya. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};
export default Footer;