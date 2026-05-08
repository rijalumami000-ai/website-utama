import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { Download, Share2, ArrowLeft, Loader2, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/customSupabaseClient';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { useToast } from '@/components/ui/use-toast';

const BuktiPendaftaranPage = () => {
  const { nomor_pendaftaran } = useParams();
  const [data, setData] = useState(null);
  const [logoUrl, setLogoUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [pdfGenerating, setPdfGenerating] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setErrorMsg('');
        
        // Fetch Logo
        const { data: meta } = await supabase.from('page_metadata').select('logo_url').eq('page_name', 'home').maybeSingle();
        if(meta?.logo_url) setLogoUrl(meta.logo_url);

        // Fetch Data
        const { data: reg, error } = await supabase
          .from('registrations')
          .select('*, gelombang:gelombang_id(nama_gelombang)')
          .eq('registration_number', nomor_pendaftaran)
          .maybeSingle();

        if (error) throw error;
        if (!reg) {
          setErrorMsg('Data pendaftaran tidak ditemukan. Pastikan nomor pendaftaran benar.');
          toast({ variant: 'destructive', title: 'Tidak Ditemukan', description: 'Data pendaftaran tidak ditemukan.' });
          return;
        }
        setData(reg);
      } catch (err) {
        console.error(err);
        setErrorMsg('Gagal memuat data. Periksa koneksi internet Anda.');
        toast({ variant: 'destructive', title: 'Error', description: 'Gagal memuat data.' });
      } finally {
        setLoading(false);
      }
    };
    if (nomor_pendaftaran) fetchData();
  }, [nomor_pendaftaran, toast]);

  const handleDownloadPDF = async () => {
    if (!data) return;
    setPdfGenerating(true);
    
    const element = document.getElementById('bukti-pendaftaran-content');
    if (!element) return;
    
    try {
      const canvas = await html2canvas(element, { scale: 2, useCORS: true, logging: false });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const margin = 20; // 20mm margin
      const printWidth = pdfWidth - (margin * 2);
      const printHeight = (canvas.height * printWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', margin, margin, printWidth, printHeight);
      pdf.save(`Bukti_Pendaftaran_${data.registration_number}.pdf`);
      toast({ title: 'Sukses', description: 'PDF berhasil diunduh.' });
    } catch (err) {
      console.error('PDF Generation Error:', err);
      toast({ variant: 'destructive', title: 'Gagal', description: 'Tidak dapat menghasilkan PDF.' });
    } finally {
      setPdfGenerating(false);
    }
  };

  const handleShare = () => {
    if (!data) return;
    const shareText = `Bukti Pendaftaran Santri Baru Pondok Pesantren Al-Hamid\n\nNomor Pendaftaran: ${data.registration_number}\nNama: ${data.nama_santri}\nStatus: ${data.status || 'Sedang Diproses'}\n\nCek status pendaftaran Anda di:\n${window.location.origin}/psb/cek-status`;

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

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8FAFC]">
        <Loader2 className="w-12 h-12 animate-spin text-[#3B82F6] mb-4" />
        <p className="text-[#64748B] font-medium">Memuat data pendaftaran...</p>
      </div>
    );
  }

  if (errorMsg || !data) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8FAFC] p-4 text-center">
        <div className="w-20 h-20 bg-red-100 text-red-500 rounded-full flex items-center justify-center mb-6">
          <Info className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Oops!</h2>
        <p className="text-slate-600 mb-8 max-w-md">{errorMsg}</p>
        <Button onClick={() => navigate('/psb')} className="bg-[#3B82F6] hover:bg-[#1E40AF]">
          <ArrowLeft className="w-4 h-4 mr-2" /> Kembali ke Beranda
        </Button>
      </div>
    );
  }

  return (
    <div className="py-8 px-4 font-poppins bg-[#F8FAFC] min-h-screen flex justify-center">
      <Helmet>
        <title>Bukti Pendaftaran - {data.registration_number}</title>
      </Helmet>

      <div className="w-full max-w-4xl">
        <div className="flex flex-wrap gap-3 mb-6 justify-between items-center print:hidden">
          <Button variant="outline" onClick={() => navigate(-1)} className="border-[#E2E8F0] text-[#1E293B] bg-white hover:bg-slate-50 shadow-sm transition-all active:scale-95">
            <ArrowLeft className="w-4 h-4 mr-2" /> Kembali
          </Button>
          <div className="flex gap-2">
            <Button onClick={handleDownloadPDF} disabled={pdfGenerating} className="bg-[#10B981] hover:bg-[#059669] text-white shadow-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg active:scale-95">
              {pdfGenerating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />} 
              Unduh PDF
            </Button>
            <Button variant="outline" onClick={handleShare} className="bg-[#EFF6FF] border-[#3B82F6] text-[#3B82F6] hover:bg-[#DBEAFE] hover:text-[#1E40AF] shadow-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg active:scale-95">
              <Share2 className="w-4 h-4 mr-2" /> Bagikan
            </Button>
          </div>
        </div>

        {/* PDF Content Wrapper */}
        <div id="bukti-pendaftaran-content" className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden shadow-sm">
          {/* Header */}
          <div className="border-b-[4px] border-[#3B82F6] p-6 md:p-8 flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left bg-white">
            {logoUrl ? (
              <img src={logoUrl} alt="Logo" crossOrigin="anonymous" className="w-24 h-24 object-contain shrink-0" />
            ) : (
              <div className="w-24 h-24 bg-[#0F172A] rounded-xl flex items-center justify-center text-white font-bold text-3xl shrink-0">
                AH
              </div>
            )}
            <div className="flex-1">
              <h1 className="text-2xl md:text-3xl font-bold text-[#0F172A] uppercase tracking-wide mb-1">Pondok Pesantren Al-Hamid</h1>
              <p className="text-sm md:text-base text-[#64748B] mb-1 font-medium">Jl. S. Parman No 07 Desa Cintamulya Kec. Candipuro Kab. Lampung Selatan</p>
              <p className="text-sm text-[#64748B]">Telp: +62 812-3456-7890 | Email: alhamidcintamulyaa@gmail.com</p>
            </div>
          </div>

          <div className="p-6 md:p-10">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-[#1E40AF] underline decoration-2 underline-offset-8 mb-3">BUKTI PENDAFTARAN SANTRI BARU</h2>
              <p className="text-[#475569] font-semibold text-lg">Tahun Ajaran 2026/2027</p>
            </div>

            <div className="flex flex-col md:flex-row justify-between items-center bg-[#F8FAFC] p-5 rounded-xl border border-[#E2E8F0] gap-4 mb-10">
              <div className="text-center md:text-left">
                <p className="text-xs text-[#64748B] uppercase tracking-wider mb-1 font-bold">Nomor Pendaftaran</p>
                <p className="text-2xl md:text-3xl font-mono font-bold text-[#0F172A] tracking-wider">{data.registration_number}</p>
              </div>
              <div className="hidden md:block h-12 w-px bg-[#CBD5E1]"></div>
              <div className="text-center">
                <p className="text-xs text-[#64748B] uppercase tracking-wider mb-1 font-bold">Tanggal Daftar</p>
                <p className="font-bold text-[#1E293B] text-lg">{new Date(data.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
              </div>
              <div className="hidden md:block h-12 w-px bg-[#CBD5E1]"></div>
              <div className="text-center md:text-right">
                <p className="text-xs text-[#64748B] uppercase tracking-wider mb-1 font-bold">Status</p>
                <span className={`inline-block px-4 py-1.5 rounded-full text-sm font-bold border ${
                  data.status === 'Diterima' ? 'bg-[#ECFDF5] text-[#10B981] border-[#A7F3D0]' :
                  data.status === 'Tidak Diterima' ? 'bg-[#FEF2F2] text-[#EF4444] border-[#FECACA]' :
                  'bg-[#FFFBEB] text-[#F59E0B] border-[#FDE68A]'
                }`}>
                  {data.status || 'Sedang Diproses'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-8">
              {/* Data Diri Santri */}
              <section>
                <h3 className="text-lg font-bold text-white bg-[#3B82F6] px-4 py-2 rounded-t-lg mb-0">Informasi Pendaftar</h3>
                <div className="border border-[#E2E8F0] border-t-0 rounded-b-lg p-5">
                  <table className="w-full text-sm md:text-base text-left">
                    <tbody>
                      <tr className="border-b border-dashed border-[#E2E8F0]"><td className="py-3 w-1/3 text-[#64748B] font-medium">Nama Lengkap</td><td className="py-3 font-bold text-[#0F172A] uppercase">: {data.nama_santri}</td></tr>
                      <tr className="border-b border-dashed border-[#E2E8F0]"><td className="py-3 text-[#64748B] font-medium">NIK</td><td className="py-3 font-semibold text-[#1E293B]">: {data.nik}</td></tr>
                      <tr className="border-b border-dashed border-[#E2E8F0]"><td className="py-3 text-[#64748B] font-medium">Jenis Kelamin</td><td className="py-3 font-semibold text-[#1E293B]">: {data.jenis_kelamin}</td></tr>
                      <tr className="border-b border-dashed border-[#E2E8F0]"><td className="py-3 text-[#64748B] font-medium">Tempat, Tanggal Lahir</td><td className="py-3 font-semibold text-[#1E293B]">: {data.tempat_lahir}, {new Date(data.tanggal_lahir).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</td></tr>
                      <tr><td className="py-3 text-[#64748B] font-medium align-top">Alamat Lengkap</td><td className="py-3 font-semibold text-[#1E293B]">: {data.alamat_lengkap}</td></tr>
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Pendidikan & Pesantren */}
              <section>
                <h3 className="text-lg font-bold text-white bg-[#3B82F6] px-4 py-2 rounded-t-lg mb-0">Informasi Tambahan</h3>
                <div className="border border-[#E2E8F0] border-t-0 rounded-b-lg p-5">
                  <table className="w-full text-sm md:text-base text-left">
                    <tbody>
                      <tr className="border-b border-dashed border-[#E2E8F0]"><td className="py-3 w-1/3 text-[#64748B] font-medium">Asal Sekolah</td><td className="py-3 font-semibold text-[#1E293B]">: {data.asal_sekolah}</td></tr>
                      <tr className="border-b border-dashed border-[#E2E8F0]"><td className="py-3 text-[#64748B] font-medium">Jenjang Tujuan</td><td className="py-3 font-bold text-[#1E40AF]">: {data.jenjang_pendidikan}</td></tr>
                      <tr className="border-b border-dashed border-[#E2E8F0]"><td className="py-3 text-[#64748B] font-medium">Gelombang Daftar</td><td className="py-3 font-semibold text-[#1E293B]">: {data.gelombang?.nama_gelombang || '-'}</td></tr>
                      <tr className="border-b border-dashed border-[#E2E8F0]"><td className="py-3 text-[#64748B] font-medium">Riwayat Mondok</td><td className="py-3 font-semibold text-[#1E293B]">: {data.riwayat_pondok}</td></tr>
                      {data.riwayat_pondok === 'Sudah pernah' && (
                        <tr><td className="py-3 text-[#64748B] font-medium">Nama Pondok Sebelumnya</td><td className="py-3 font-semibold text-[#1E293B]">: {data.nama_pondok} - {data.alamat_pondok}</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Data Orangtua/Wali */}
              <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-lg font-bold text-white bg-[#3B82F6] px-4 py-2 rounded-t-lg mb-0">Informasi Orang Tua</h3>
                  <div className="border border-[#E2E8F0] border-t-0 rounded-b-lg p-5 h-full">
                    <table className="w-full text-sm text-left">
                      <tbody>
                        <tr className="border-b border-dashed border-[#E2E8F0]"><td className="py-2 text-[#64748B] font-medium w-1/3">Nama Ayah</td><td className="py-2 font-semibold text-[#1E293B]">: {data.nama_ayah || '-'}</td></tr>
                        <tr className="border-b border-dashed border-[#E2E8F0]"><td className="py-2 text-[#64748B] font-medium">Pekerjaan Ayah</td><td className="py-2 font-semibold text-[#1E293B]">: {data.pekerjaan_ayah || '-'}</td></tr>
                        <tr className="border-b border-dashed border-[#E2E8F0]"><td className="py-2 text-[#64748B] font-medium">No. WA Ayah</td><td className="py-2 font-semibold text-[#1E293B]">: {data.nomor_wa_ayah || '-'}</td></tr>
                        <tr className="border-b border-dashed border-[#E2E8F0]"><td className="py-2 text-[#64748B] font-medium">Nama Ibu</td><td className="py-2 font-semibold text-[#1E293B]">: {data.nama_ibu || '-'}</td></tr>
                        <tr className="border-b border-dashed border-[#E2E8F0]"><td className="py-2 text-[#64748B] font-medium">Pekerjaan Ibu</td><td className="py-2 font-semibold text-[#1E293B]">: {data.pekerjaan_ibu || '-'}</td></tr>
                        <tr><td className="py-2 text-[#64748B] font-medium">No. WA Ibu</td><td className="py-2 font-semibold text-[#1E293B]">: {data.nomor_wa_ibu || '-'}</td></tr>
                      </tbody>
                    </table>
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white bg-[#3B82F6] px-4 py-2 rounded-t-lg mb-0">Informasi Wali</h3>
                  <div className="border border-[#E2E8F0] border-t-0 rounded-b-lg p-5 h-full">
                    <table className="w-full text-sm text-left">
                      <tbody>
                        <tr className="border-b border-dashed border-[#E2E8F0]"><td className="py-2 text-[#64748B] font-medium w-1/3">Nama Wali</td><td className="py-2 font-semibold text-[#1E293B]">: {data.nama_wali || '-'}</td></tr>
                        <tr className="border-b border-dashed border-[#E2E8F0]"><td className="py-2 text-[#64748B] font-medium">Pekerjaan Wali</td><td className="py-2 font-semibold text-[#1E293B]">: {data.pekerjaan_wali || '-'}</td></tr>
                        <tr><td className="py-2 text-[#64748B] font-medium">No. WA Wali</td><td className="py-2 font-semibold text-[#1E293B]">: {data.nomor_wa_wali || '-'}</td></tr>
                        <tr><td colSpan="2" className="pt-4 text-xs text-[#94A3B8] italic">*Data wali diisi jika santri tidak tinggal bersama orang tua kandung.</td></tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>
            </div>

            {/* Footer / TTD Section */}
            <div className="mt-16 pt-8 border-t-[3px] border-double border-[#E2E8F0]">
              <div className="text-center md:text-left text-sm text-[#475569]">
                <p className="font-bold text-[#0F172A] mb-1">Catatan Penting:</p>
                <ol className="list-decimal list-inside space-y-1 ml-4 mb-4">
                  <li>Dokumen ini adalah bukti pendaftaran resmi yang sah.</li>
                  <li>Harap simpan dan bawa dokumen ini (atau tunjukkan versi digital) saat daftar ulang.</li>
                  <li>Pantau status pendaftaran secara berkala melalui website.</li>
                </ol>
                <p className="text-xs mt-4">Dicetak sistem pada: <span className="font-medium">{new Date().toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'short' })}</span></p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BuktiPendaftaranPage;