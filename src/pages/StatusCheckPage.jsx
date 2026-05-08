import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { ChevronRight, Home, Search, AlertCircle, Loader2, Download, Share2, Users, Briefcase } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/customSupabaseClient';
import { FadeIn, SlideUp } from '@/components/ui/AnimationUtilities';
import { generatePDFFromElement } from '@/lib/pdfUtils';
import { useToast } from '@/components/ui/use-toast';
import PSBBottomNavigation from '@/components/PSBBottomNavigation';

const StatusCheckPage = () => {
  const [searchValue, setSearchValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [pdfGenerating, setPdfGenerating] = useState(false);
  const { toast } = useToast();

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchValue.trim()) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const isNik = /^\d{16}$/.test(searchValue.trim());
      const queryCol = isNik ? 'nik' : 'registration_number';

      const { data, error: fetchError } = await supabase
        .from('registrations')
        .select(`
          *,
          gelombang:gelombang_id (nama_gelombang)
        `)
        .eq(queryCol, searchValue.trim())
        .maybeSingle();

      if (fetchError) throw fetchError;

      if (!data) {
        setError('Data pendaftaran tidak ditemukan. Periksa kembali Nomor Pendaftaran atau NIK Anda.');
      } else {
        setResult(data);
      }
    } catch (err) {
      console.error("Error fetching status:", err);
      setError('Terjadi kesalahan saat mencari data. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Diterima': return 'bg-[#10B981] text-white border border-[#059669]';
      case 'Tidak Diterima': return 'bg-[#EF4444] text-white border border-[#DC2626]';
      case 'Sedang Diproses':
      default: return 'bg-[#F59E0B] text-white border border-[#D97706]';
    }
  };

  const handleDownloadPDF = async () => {
    if (!result) return;
    setPdfGenerating(true);
    try {
      await generatePDFFromElement('pdf-export-content', `Bukti_Pendaftaran_${result.registration_number}.pdf`);
      toast({ title: 'Sukses', description: 'PDF berhasil diunduh.' });
    } catch (err) {
      toast({ variant: 'destructive', title: 'Gagal', description: 'Tidak dapat menghasilkan PDF.' });
    } finally {
      setPdfGenerating(false);
    }
  };

  const handleShare = () => {
    if (!result) return;
    const shareText = `Bukti Pendaftaran Santri Baru Pondok Pesantren Al-Hamid\n\nNomor Pendaftaran: ${result.registration_number}\nNama: ${result.nama_santri}\nStatus: ${result.status || 'Sedang Diproses'}\n\nCek status pendaftaran Anda di:\n${window.location.origin}/psb/cek-status`;

    if (navigator.share) {
      navigator.share({
        title: 'Bukti Pendaftaran PSB Al-Hamid',
        text: shareText,
        url: `${window.location.origin}/psb/cek-status`,
      }).catch((error) => console.log('Error sharing', error));
    } else {
      const waUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
      window.open(waUrl, '_blank');
      toast({ title: 'Membuka WhatsApp', description: 'Mengarahkan ke WhatsApp untuk membagikan.' });
    }
  };

  return (
    <div className="pt-8 pb-24 md:pb-8 px-4 font-poppins bg-[#F8FAFC] min-h-screen relative z-10">
      <Helmet>
        <title>Cek Status Pendaftaran - PSB Al-Hamid</title>
      </Helmet>

      <div className="container mx-auto max-w-4xl">
        <nav className="flex mb-6 text-sm text-[#64748B]">
          <Link to="/psb" className="hover:text-[#3B82F6] flex items-center transition-colors">
            <Home className="w-4 h-4 mr-1" /> Beranda
          </Link>
          <ChevronRight className="w-4 h-4 mx-2 mt-0.5" />
          <span className="text-[#1E293B] font-medium">Cek Status</span>
        </nav>

        <SlideUp className="bg-white rounded-2xl shadow-sm p-6 md:p-10 border border-[#E2E8F0] mb-8">
          <div className="text-center max-w-xl mx-auto mb-8">
            <h1 className="text-3xl font-bold text-[#0F172A] mb-3">Cek Status Pendaftaran</h1>
            <p className="text-[#64748B]">Masukkan Nomor Pendaftaran (PSB-YYYY-XXXXX) atau NIK Santri untuk melihat status terkini.</p>
          </div>

          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto mb-10">
            <Input 
              placeholder="PSB-YYYY-XXXXX atau NIK" 
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              className="h-12 text-lg text-[#1E293B] text-center sm:text-left shadow-sm"
              disabled={loading}
            />
            <Button type="submit" className="h-12 bg-[#3B82F6] hover:bg-[#1E40AF] px-8 text-white font-bold transition-all hover:scale-105 active:scale-95" disabled={loading || !searchValue.trim()}>
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Search className="w-5 h-5 mr-2" /> Cari</>}
            </Button>
          </form>

          {error && (
            <FadeIn>
              <div className="bg-[#FEF2F2] border border-[#FECACA] text-[#EF4444] p-5 rounded-xl flex flex-col items-center text-center max-w-lg mx-auto animate-shake">
                <AlertCircle className="w-8 h-8 mb-2" />
                <p className="font-semibold">{error}</p>
                <Button variant="outline" size="sm" className="mt-4 bg-white text-[#EF4444] border-[#FECACA] hover:bg-[#FEF2F2]" onClick={() => setError('')}>Coba Lagi</Button>
              </div>
            </FadeIn>
          )}

          {result && (
            <FadeIn>
              <div className="flex flex-wrap gap-3 mb-4 justify-end print:hidden">
                <Button onClick={handleDownloadPDF} disabled={pdfGenerating} className="bg-[#10B981] hover:bg-[#059669] text-white transition-all duration-300 hover:scale-105 hover:shadow-lg active:scale-95">
                  {pdfGenerating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />} 
                  Unduh Bukti (PDF)
                </Button>
                <Button variant="outline" onClick={handleShare} className="bg-[#EFF6FF] border-[#3B82F6] text-[#3B82F6] hover:bg-[#DBEAFE] hover:text-[#1E40AF] transition-all duration-300 hover:scale-105 hover:shadow-lg active:scale-95">
                  <Share2 className="w-4 h-4 mr-2" /> Bagikan
                </Button>
              </div>

              {/* PDF Content Wrapper */}
              <div id="pdf-export-content" className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden shadow-sm">
                <div className="bg-[#0F172A] p-6 text-white text-center border-b-4 border-[#3B82F6]">
                  <h2 className="text-2xl font-bold mb-1">Bukti Pendaftaran Santri Baru</h2>
                  <p className="text-sm text-gray-300">Pondok Pesantren Al-Hamid Cintamulya</p>
                  <div className="mt-4 inline-block bg-white/10 px-4 py-2 rounded-lg border border-white/20">
                    <span className="text-xs uppercase tracking-wider text-gray-300 block mb-1">Nomor Pendaftaran</span>
                    <span className="font-mono text-xl font-bold">{result.registration_number}</span>
                  </div>
                </div>

                <div className="p-6 md:p-8 space-y-8">
                  {/* Status Section */}
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-[#F8FAFC] p-4 rounded-xl border border-[#E2E8F0] gap-4">
                    <div>
                      <p className="text-sm text-[#64748B] font-medium mb-1">Status Pendaftaran</p>
                      <span className={`inline-block px-4 py-1.5 rounded-full text-sm font-bold shadow-sm ${getStatusColor(result.status)}`}>
                        {result.status}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm text-[#64748B] font-medium mb-1">Tanggal Daftar</p>
                      <p className="font-semibold text-[#1E293B]">{new Date(result.created_at).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                    </div>
                    <div>
                      <p className="text-sm text-[#64748B] font-medium mb-1">Gelombang</p>
                      <p className="font-semibold text-[#1E293B]">{result.gelombang?.nama_gelombang || '-'}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-8">
                    {/* Biodata Santri */}
                    <section>
                      <h3 className="text-lg font-bold text-[#0F172A] flex items-center border-b border-[#E2E8F0] pb-2 mb-4">
                        <Users className="w-5 h-5 mr-2 text-[#3B82F6]" /> Biodata Santri
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div><span className="text-[#64748B] block">Nama Lengkap</span><strong className="text-[#1E293B]">{result.nama_santri}</strong></div>
                        <div><span className="text-[#64748B] block">NIK</span><strong className="text-[#1E293B]">{result.nik}</strong></div>
                        <div><span className="text-[#64748B] block">Jenis Kelamin</span><strong className="text-[#1E293B]">{result.jenis_kelamin}</strong></div>
                        <div><span className="text-[#64748B] block">Tempat, Tgl Lahir</span><strong className="text-[#1E293B]">{result.tempat_lahir}, {new Date(result.tanggal_lahir).toLocaleDateString('id-ID')}</strong></div>
                        <div><span className="text-[#64748B] block">Asal Sekolah</span><strong className="text-[#1E293B]">{result.asal_sekolah}</strong></div>
                        <div><span className="text-[#64748B] block">Jenjang Tujuan</span><strong className="text-[#1E293B]">{result.jenjang_pendidikan}</strong></div>
                        <div className="md:col-span-2"><span className="text-[#64748B] block">Alamat</span><strong className="text-[#1E293B]">{result.alamat_lengkap}</strong></div>
                        {result.riwayat_pondok === 'Sudah pernah' && (
                          <div className="md:col-span-2"><span className="text-[#64748B] block">Pondok Sebelumnya</span><strong className="text-[#1E293B]">{result.nama_pondok} - {result.alamat_pondok}</strong></div>
                        )}
                      </div>
                    </section>

                    {/* Data Orangtua */}
                    <section>
                      <h3 className="text-lg font-bold text-[#0F172A] flex items-center border-b border-[#E2E8F0] pb-2 mb-4">
                        <Briefcase className="w-5 h-5 mr-2 text-[#3B82F6]" /> Data Orangtua / Wali
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        {result.nama_ayah && <div><span className="text-[#64748B] block">Nama Ayah</span><strong className="text-[#1E293B]">{result.nama_ayah}</strong></div>}
                        {result.pekerjaan_ayah && <div><span className="text-[#64748B] block">Pekerjaan Ayah</span><strong className="text-[#1E293B]">{result.pekerjaan_ayah}</strong></div>}
                        {result.nomor_wa_ayah && <div><span className="text-[#64748B] block">WA Ayah</span><strong className="text-[#1E293B]">{result.nomor_wa_ayah}</strong></div>}
                        <div className="hidden md:block"></div>
                        
                        {result.nama_ibu && <div><span className="text-[#64748B] block">Nama Ibu</span><strong className="text-[#1E293B]">{result.nama_ibu}</strong></div>}
                        {result.pekerjaan_ibu && <div><span className="text-[#64748B] block">Pekerjaan Ibu</span><strong className="text-[#1E293B]">{result.pekerjaan_ibu}</strong></div>}
                        {result.nomor_wa_ibu && <div><span className="text-[#64748B] block">WA Ibu</span><strong className="text-[#1E293B]">{result.nomor_wa_ibu}</strong></div>}
                        <div className="hidden md:block"></div>

                        {result.nama_wali && <div><span className="text-[#64748B] block">Nama Wali</span><strong className="text-[#1E293B]">{result.nama_wali}</strong></div>}
                        {result.pekerjaan_wali && <div><span className="text-[#64748B] block">Pekerjaan Wali</span><strong className="text-[#1E293B]">{result.pekerjaan_wali}</strong></div>}
                        {result.nomor_wa_wali && <div><span className="text-[#64748B] block">WA Wali</span><strong className="text-[#1E293B]">{result.nomor_wa_wali}</strong></div>}
                      </div>
                    </section>
                  </div>
                </div>
              </div>
            </FadeIn>
          )}
        </SlideUp>
      </div>
      <PSBBottomNavigation />
    </div>
  );
};

export default StatusCheckPage;