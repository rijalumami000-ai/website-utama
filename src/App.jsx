import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet, Navigate, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { AdminAuthProvider } from '@/contexts/AdminAuthContext';
import { PSBAdminAuthProvider } from '@/contexts/PSBAdminAuthContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { Toaster } from "@/components/ui/toaster";
import { useAnalytics } from '@/hooks/useAnalytics';
import { useAnalyticsTracking } from '@/hooks/useAnalyticsTracking';
import { useMetadataSync } from '@/hooks/useMetadataSync';

// SEO and Meta Utilities
import { getPageMetadata, generateCanonicalURL, updateOpenGraphTags } from '@/utils/seoHelpers';
import { updateMetaTags } from '@/utils/metaTags';
import { generateOrganizationSchema, injectStructuredData } from '@/utils/structuredData';

// Public Layout Components
import Header from '@/components/Header';
import MobileHeader from '@/components/MobileHeader';
import BottomNavigation from '@/components/BottomNavigation';
import AboutUsModal from '@/components/AboutUsModal';
import AnalyticsDebugger from '@/components/AnalyticsDebugger';

// Public Components
import HeroSection from '@/components/HeroSection';
import AboutSection from '@/components/AboutSection';
import BeritaSection from '@/components/BeritaSection';
import KegiatanSection from '@/components/KegiatanSection';
import Footer from '@/components/Footer';

// Pages
import LembagaPendidikanPage from '@/pages/LembagaPendidikanPage';
import LembagaMtsPage from '@/pages/LembagaMtsPage';
import LembagaMaiPage from '@/pages/LembagaMaiPage';
import PendidikanDiniyahPage from '@/pages/PendidikanDiniyahPage';
import PendidikanMurottalPage from '@/pages/PendidikanMurottalPage';
import KontakSosialPage from '@/pages/KontakSosialPage';
import TestimonialPage from '@/pages/TestimonialPage';
import BeritaHomePage from '@/pages/BeritaHomePage';
import BeritaListPage from '@/pages/BeritaListPage';
import BeritaDetailPage from '@/pages/BeritaDetailPage';
import KegiatanDetailPage from '@/pages/KegiatanDetailPage';
import DummyPage from '@/pages/DummyPage';
import TentangMenuPage from '@/pages/TentangMenuPage';
import ProfilPesantrenPage from '@/pages/ProfilPesantrenPage';
import VisiMisiPage from '@/pages/VisiMisiPage';
import FasilitasPage from '@/pages/FasilitasPage';
import PrestasiPage from '@/pages/PrestasiPage';
import GaleriPage from '@/pages/GaleriPage';
import GaleriHasilPage from '@/pages/GaleriHasilPage';
import AlumniPage from '@/pages/AlumniPage';
import PengasuhPage from '@/pages/PengasuhPage';
import GuruDiniyahPage from '@/pages/GuruDiniyahPage';
import GuruPmqPage from '@/pages/GuruPmqPage';
import KotakSaranPage from '@/pages/KotakSaranPage';
import VideoPage from '@/pages/VideoPage';
import HeaderDemo from '@/pages/HeaderDemo';

// PSB Components
import PSBLayout from '@/components/PSBLayout';
import PSBHomePage from '@/pages/PSBHomePage';
import RegistrationPage from '@/pages/RegistrationPage';
import StatusCheckPage from '@/pages/StatusCheckPage';
import PSBInformasiPage from '@/pages/PSBInformasiPage';
import BuktiPendaftaranPage from '@/pages/BuktiPendaftaranPage';
import MonitoringPage from '@/pages/MonitoringPage';

// PSB Admin Components
import PSBAdminLoginPage from '@/pages/admin/psb/PSBAdminLoginPage';
import PSBAdminLayout from '@/components/admin/psb/PSBAdminLayout';
import ProtectedPSBAdminRoute from '@/components/admin/psb/ProtectedPSBAdminRoute';
import PSBAdminDashboardPage from '@/pages/admin/psb/PSBAdminDashboardPage';
import PSBAdminOfflinePage from '@/pages/admin/psb/PSBAdminOfflinePage';
import PSBAdminStatistikPage from '@/pages/admin/psb/PSBAdminStatistikPage';
import PSBAdminGelombangPage from '@/pages/admin/psb/PSBAdminGelombangPage';
import PSBAdminRiwayatHapusPage from '@/pages/admin/psb/PSBAdminRiwayatHapusPage';
import PSBAdminInformasiPage from '@/pages/admin/psb/PSBAdminInformasiPage';
import MessageTemplateSettingsPage from '@/pages/admin/settings/MessageTemplateSettingsPage';
import PSBHomeSettingsPage from '@/pages/admin/psb/PSBHomeSettingsPage';

// Admin Components
import AdminLoginPage from '@/pages/admin/AdminLoginPage';
import AdminLayout from '@/components/admin/AdminLayout';
import AdminDashboard from '@/pages/admin/AdminDashboard';
import ProtectedAdminRoute from '@/components/admin/ProtectedAdminRoute';
import AdminKategoriManagement from '@/pages/admin/AdminKategoriManagement';
import AdminProfilPesantrenPage from '@/pages/admin/AdminProfilPesantrenPage';
import AdminVisiMisiPage from '@/pages/admin/AdminVisiMisiPage';
import AdminPengasuhPage from '@/pages/admin/AdminPengasuhPage';
import AdminKontakSosialPage from '@/pages/admin/AdminKontakSosialPage';
import AdminGaleriPage from '@/pages/admin/AdminGaleriPage';
import AdminGaleriKategoriPage from '@/pages/admin/AdminGaleriKategoriPage';
import AdminGaleriFotoPage from '@/pages/admin/AdminGaleriFotoPage';
import AdminFasilitasPage from '@/pages/admin/AdminFasilitasPage';
import AdminAlumniPage from '@/pages/admin/AdminAlumniPage';
import AdminPrestasiPage from '@/pages/admin/AdminPrestasiPage';
import AdminPrestasiHeroPage from '@/pages/admin/AdminPrestasiHeroPage';
import AdminBrosurPage from '@/pages/admin/AdminBrosurPage';
import AdminLogoSettingsPage from '@/pages/admin/AdminLogoSettingsPage';
import AdminLembagaFormalPage from '@/pages/admin/AdminLembagaFormalPage';
import AdminPendidikanNonformalPage from '@/pages/admin/AdminPendidikanNonformalPage';
import AdminGuruDiniyahPage from '@/pages/admin/AdminGuruDiniyahPage';
import AdminGuruPmqPage from '@/pages/admin/AdminGuruPmqPage';
import AdminTestimonialPage from '@/pages/admin/AdminTestimonialPage';
import AdminLembagaImagesPage from '@/pages/admin/AdminLembagaImagesPage';
import AdminBeritaKategoriPage from '@/pages/admin/AdminBeritaKategoriPage';
import AdminBeritaListPage from '@/pages/admin/AdminBeritaListPage';
import AdminKegiatanListPage from '@/pages/admin/AdminKegiatanListPage';
import SettingBeritaPage from '@/pages/admin/SettingBeritaPage';
import KategoriUrutanPage from '@/pages/admin/KategoriUrutanPage';
import AdminKotakSaranPage from '@/pages/admin/AdminKotakSaranPage';
import AdminVideoPage from '@/pages/admin/AdminVideoPage';
import AdminSecurityLogPage from '@/pages/admin/AdminSecurityLogPage';
import AdminAnalyticsPage from '@/pages/admin/AdminAnalyticsPage';
import AdminSEOPage from '@/pages/admin/AdminSEOPage';
import BrandingSettingsPage from '@/pages/admin/BrandingSettingsPage';

const AppTrackerAndSEO = () => {
  const location = useLocation();
  const { trackView } = useAnalytics();
  useAnalyticsTracking(); 
  
  useEffect(() => {
    trackView();

    const meta = getPageMetadata(location.pathname);
    const url = generateCanonicalURL(location.pathname);
    meta.url = url;
    
    updateMetaTags(meta.title, meta.description, meta.keywords, meta.image, url);
    updateOpenGraphTags(meta);

    injectStructuredData(generateOrganizationSchema());

  }, [location.pathname]);

  return null;
};

const DynamicMetadata = () => {
  const { metadata } = useMetadataSync();
  const currentUrl = typeof window !== 'undefined' ? window.location.origin : 'https://santribaruponpesalhamid.online';

  return (
    <Helmet>
      <title>{metadata.sharing_title || metadata.brand_name}</title>
      <meta name="description" content={metadata.sharing_description} />
      
      {/* Favicon */}
      {metadata.brand_logo && (
        <link rel="icon" type="image/png" href={metadata.brand_logo} />
      )}
      
      {/* Open Graph */}
      <meta property="og:type" content="website" />
      <meta property="og:url" content={currentUrl} />
      <meta property="og:title" content={metadata.sharing_title || metadata.brand_name} />
      <meta property="og:description" content={metadata.sharing_description} />
      <meta property="og:image" content={metadata.sharing_image_url} />
      <meta property="og:site_name" content={metadata.brand_name} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={currentUrl} />
      <meta name="twitter:title" content={metadata.sharing_title || metadata.brand_name} />
      <meta name="twitter:description" content={metadata.sharing_description} />
      <meta name="twitter:image" content={metadata.sharing_image_url} />
    </Helmet>
  );
};

const PublicLayout = () => {
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white dark:bg-[#1a1a1a] pb-20 md:pb-24 transition-colors duration-300">
      <Header />
      <motion.main
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full pt-[100px]"
      >
        <Outlet />
      </motion.main>
      <Footer />
      <BottomNavigation onOpenAbout={() => setIsAboutModalOpen(true)} />
      <AboutUsModal isOpen={isAboutModalOpen} onClose={() => setIsAboutModalOpen(false)} />
    </div>
  );
};

const LandingPage = () => (
  <>
    <HeroSection />
    <AboutSection />
    <BeritaSection />
    <KegiatanSection />
  </>
);

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <Router>
          <DynamicMetadata />
          <AppTrackerAndSEO />
          <AdminAuthProvider>
            <PSBAdminAuthProvider>
              <Helmet>
                <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0" />
              </Helmet>
              
              <Routes>
                {/* Standalone Monitoring Route - No Navigation Wrappers */}
                <Route path="/psb/monitoring" element={<MonitoringPage />} />

                {/* PSB Admin Routes */}
                <Route path="/psb/admin/login" element={<PSBAdminLoginPage />} />
                <Route element={<ProtectedPSBAdminRoute />}>
                  <Route path="/psb/admin" element={<PSBAdminLayout />}>
                    <Route index element={<PSBAdminDashboardPage />} />
                    <Route path="dashboard" element={<PSBAdminDashboardPage />} />
                    <Route path="offline" element={<PSBAdminOfflinePage />} />
                    <Route path="statistik" element={<PSBAdminStatistikPage />} />
                    <Route path="gelombang" element={<PSBAdminGelombangPage />} />
                    <Route path="riwayat-hapus" element={<PSBAdminRiwayatHapusPage />} />
                    <Route path="informasi" element={<PSBAdminInformasiPage />} />
                    <Route path="message-templates" element={<MessageTemplateSettingsPage />} />
                    <Route path="home-settings" element={<PSBHomeSettingsPage />} />
                  </Route>
                </Route>

                <Route path="/admin/psb" element={<Navigate to="/psb/admin/login" replace />} />

                {/* PSB Routes */}
                <Route path="/psb" element={<PSBLayout />}>
                  <Route index element={<PSBHomePage />} />
                  <Route path="pendaftaran" element={<RegistrationPage />} />
                  <Route path="cek-status" element={<StatusCheckPage />} />
                  <Route path="informasi" element={<PSBInformasiPage />} />
                  <Route path="bukti-pendaftaran/:nomor_pendaftaran" element={<BuktiPendaftaranPage />} />
                </Route>

                {/* Public Layout Routes */}
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/berita" element={<BeritaHomePage />} />
                  <Route path="/berita/:kategori_id" element={<BeritaListPage />} />
                  <Route path="/berita/:kategori_id/:berita_id" element={<BeritaDetailPage />} />
                  <Route path="/kegiatan/:id" element={<KegiatanDetailPage />} />
                  <Route path="/tentang" element={<TentangMenuPage />} />
                  <Route path="/profil-pesantren" element={<ProfilPesantrenPage />} />
                  <Route path="/visi-misi" element={<VisiMisiPage />} />
                  <Route path="/fasilitas" element={<FasilitasPage />} />
                  <Route path="/prestasi" element={<PrestasiPage />} />
                  <Route path="/testimonial" element={<TestimonialPage />} />
                  <Route path="/hubungi-kami" element={<KontakSosialPage />} />
                  <Route path="/galeri" element={<GaleriPage />} />
                  <Route path="/tentang/galeri" element={<Navigate to="/galeri" replace />} />
                  <Route path="/tentang/galeri/:kategoriId" element={<GaleriHasilPage />} />
                  <Route path="/alumni" element={<AlumniPage />} />
                  <Route path="/pengasuh" element={<PengasuhPage />} />
                  <Route path="/guru-diniyah" element={<GuruDiniyahPage />} />
                  <Route path="/guru-pmq" element={<GuruPmqPage />} />
                  <Route path="/kotak-saran" element={<KotakSaranPage />} />
                  <Route path="/tentang/video" element={<VideoPage />} />
                  <Route path="/lembaga" element={<LembagaPendidikanPage />} />
                  <Route path="/lembaga/mts-ma" element={<LembagaMtsPage />} />
                  <Route path="/lembaga-mts" element={<LembagaMtsPage />} /> 
                  <Route path="/lembaga/mai-ma" element={<LembagaMaiPage />} />
                  <Route path="/lembaga-mai" element={<LembagaMaiPage />} /> 
                  <Route path="/pendidikan/diniyah" element={<PendidikanDiniyahPage />} />
                  <Route path="/pendidikan-diniyah" element={<PendidikanDiniyahPage />} /> 
                  <Route path="/pendidikan/murottal" element={<PendidikanMurottalPage />} />
                  <Route path="/pendidikan-murottal" element={<PendidikanMurottalPage />} /> 
                  <Route path="/dummy" element={<DummyPage />} />
                  <Route path="/header-demo" element={<HeaderDemo />} />
                </Route>

                {/* Admin Routes */}
                <Route path="/admin/login" element={<AdminLoginPage />} />
                
                <Route element={<ProtectedAdminRoute />}>
                  <Route path="/admin" element={<AdminLayout />}>
                    <Route path="dashboard" element={<AdminDashboard />} />
                    <Route path="seo" element={<AdminSEOPage />} />
                    <Route path="testimonial" element={<AdminTestimonialPage />} />
                    <Route path="lembaga-formal" element={<AdminLembagaFormalPage />} />
                    <Route path="pendidikan-nonformal" element={<AdminPendidikanNonformalPage />} />
                    <Route path="lembaga-images" element={<AdminLembagaImagesPage />} />
                    <Route path="berita/setting" element={<SettingBeritaPage />} />
                    <Route path="berita/kategori" element={<AdminBeritaKategoriPage />} />
                    <Route path="berita/kategori-urutan" element={<KategoriUrutanPage />} />
                    <Route path="berita/list" element={<AdminBeritaListPage />} />
                    <Route path="kegiatan/list" element={<AdminKegiatanListPage />} />
                    <Route path="kategori" element={<AdminKategoriManagement />} />
                    <Route path="profil-pesantren" element={<AdminProfilPesantrenPage />} />
                    <Route path="alumni" element={<AdminAlumniPage />} />
                    <Route path="guru-diniyah" element={<AdminGuruDiniyahPage />} />
                    <Route path="guru-pmq" element={<AdminGuruPmqPage />} />
                    <Route path="visi-misi" element={<AdminVisiMisiPage />} />
                    <Route path="pengasuh" element={<AdminPengasuhPage />} />
                    <Route path="kontak-sosmed" element={<AdminKontakSosialPage />} />
                    <Route path="saran" element={<AdminKotakSaranPage />} />
                    <Route path="galeri" element={<Navigate to="/admin/galeri/kategori" replace />} />
                    <Route path="galeri/kategori" element={<AdminGaleriKategoriPage />} />
                    <Route path="galeri/foto" element={<AdminGaleriFotoPage />} />
                    <Route path="galeri-foto" element={<AdminGaleriFotoPage />} />
                    <Route path="video" element={<AdminVideoPage />} />
                    <Route path="fasilitas" element={<AdminFasilitasPage />} />
                    <Route path="prestasi" element={<AdminPrestasiPage />} />
                    <Route path="brosur" element={<AdminBrosurPage />} />
                    <Route path="prestasi-hero" element={<AdminPrestasiHeroPage />} />
                    <Route path="logo-settings" element={<AdminLogoSettingsPage />} />
                    <Route path="branding-settings" element={<BrandingSettingsPage />} />
                    <Route path="security-logs" element={<AdminSecurityLogPage />} />
                    <Route path="analytics" element={<AdminAnalyticsPage />} />
                    <Route index element={<AdminDashboard />} />
                  </Route>
                </Route>
              </Routes>
              <Toaster />
              <AnalyticsDebugger />
            </PSBAdminAuthProvider>
          </AdminAuthProvider>
        </Router>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;