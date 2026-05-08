import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { supabase } from '@/lib/customSupabaseClient';
import { SlideUp, FadeIn } from '@/components/ui/AnimationUtilities';
import { Calendar, MapPin, Phone, Mail, Clock, ChevronDown, ChevronUp, Map, MonitorSmartphone } from 'lucide-react';
import PSBInformasiDownloadSection from '@/components/PSBInformasiDownloadSection';
import PSBInformasiContactSection from '@/components/PSBInformasiContactSection';
import PSBBottomNavigation from '@/components/PSBBottomNavigation';

const PSBInformasiPage = () => {
  const [gelombang, setGelombang] = useState([]);
  const [pemberangkatan, setPemberangkatan] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [settings, setSettings] = useState({ kontak: {}, alur_online: [], alur_offline: [] });
  const [loading, setLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [gelombangRes, pemberangkatanRes, faqRes, settingsRes] = await Promise.all([
          supabase.from('gelombang').select('*').order('created_at', { ascending: true }),
          supabase.from('psb_jadwal_pemberangkatan').select('*, gelombang:gelombang_id(nama_gelombang)').order('tanggal_pemberangkatan', { ascending: true }),
          supabase.from('psb_faq').select('*').order('urutan', { ascending: true }),
          supabase.from('psb_settings').select('*')
        ]);

        if (gelombangRes.data) setGelombang(gelombangRes.data);
        if (pemberangkatanRes.data) setPemberangkatan(pemberangkatanRes.data);
        if (faqRes.data) setFaqs(faqRes.data);

        if (settingsRes.data) {
          const formattedSettings = {};
          settingsRes.data.forEach(s => {
            formattedSettings[s.setting_key] = s.setting_value;
          });
          setSettings(prev => ({ ...prev, ...formattedSettings }));
        }
      } catch (err) {
        console.error('Error fetching info:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="font-poppins bg-[#F8FAFC] min-h-screen pb-24 md:pb-0 relative z-10">
      <Helmet>
        <title>Informasi PSB - Al-Hamid</title>
      </Helmet>

      <div className="bg-gradient-to-b from-[#FFFFFF] to-[#F8FAFC] py-12 px-4">
        <div className="container mx-auto max-w-5xl space-y-12">
          <SlideUp className="text-center space-y-4">
            <h1 className="text-4xl font-bold text-[#0F172A]">Informasi Pendaftaran</h1>
            <p className="text-[#64748B] max-w-2xl mx-auto">Segala informasi terkait jadwal, alur pendaftaran, dan pertanyaan yang sering diajukan ada di sini.</p>
          </SlideUp>

          {/* Jadwal Gelombang */}
          <SlideUp delay={0.1} className="bg-white rounded-2xl shadow-sm border border-[#E2E8F0] overflow-hidden">
            <div className="bg-[#0F172A] p-4 text-white flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              <h2 className="font-bold text-lg">Jadwal Gelombang</h2>
            </div>
            <div className="p-0 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F8FAFC] text-[#1E293B]">
                  <tr>
                    <th className="p-4 font-semibold">Gelombang</th>
                    <th className="p-4 font-semibold">Dibuka</th>
                    <th className="p-4 font-semibold">Ditutup</th>
                    <th className="p-4 font-semibold">Kuota</th>
                    <th className="p-4 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {gelombang.map((g, i) => (
                    <tr key={g.id} className="border-t border-[#E2E8F0] hover:bg-[#F8FAFC]">
                      <td className="p-4 font-medium text-[#1E293B]">{g.nama_gelombang}</td>
                      <td className="p-4 text-[#64748B]">{g.tanggal_mulai || '-'}</td>
                      <td className="p-4 text-[#64748B]">{g.tanggal_selesai || '-'}</td>
                      <td className="p-4 text-[#64748B]">{g.kuota}</td>
                      <td className="p-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${g.status === 'Aktif' ? 'bg-[#ECFDF5] text-[#10B981]' : 'bg-[#F1F5F9] text-[#64748B]'}`}>
                          {g.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {gelombang.length === 0 && !loading && (
                    <tr><td colSpan="5" className="p-4 text-center text-[#64748B]">Jadwal belum tersedia</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </SlideUp>

          {/* Jadwal Pemberangkatan */}
          <SlideUp delay={0.2} className="bg-white rounded-2xl shadow-sm border border-[#E2E8F0] overflow-hidden">
            <div className="bg-[#1E40AF] p-4 text-white flex items-center gap-2">
              <Map className="w-5 h-5" />
              <h2 className="font-bold text-lg">Jadwal Pemberangkatan ke Pondok</h2>
            </div>
            <div className="p-0 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F8FAFC] text-[#1E293B]">
                  <tr>
                    <th className="p-4 font-semibold">Gelombang</th>
                    <th className="p-4 font-semibold">Tanggal</th>
                    <th className="p-4 font-semibold">Lokasi Kumpul</th>
                    <th className="p-4 font-semibold">Keterangan</th>
                  </tr>
                </thead>
                <tbody>
                  {pemberangkatan.map((p, i) => (
                    <tr key={p.id} className="border-t border-[#E2E8F0] hover:bg-[#F8FAFC]">
                      <td className="p-4 font-medium text-[#1E293B]">{p.gelombang?.nama_gelombang}</td>
                      <td className="p-4 text-[#64748B] font-semibold">{p.tanggal_pemberangkatan ? new Date(p.tanggal_pemberangkatan).toLocaleDateString('id-ID') : '-'}</td>
                      <td className="p-4 text-[#64748B]">{p.lokasi}</td>
                      <td className="p-4 text-[#64748B]">{p.keterangan}</td>
                    </tr>
                  ))}
                  {pemberangkatan.length === 0 && !loading && (
                    <tr><td colSpan="4" className="p-4 text-center text-[#64748B]">Jadwal pemberangkatan belum tersedia</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </SlideUp>

          {/* Alur Pendaftaran */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <SlideUp delay={0.3} className="bg-white p-6 rounded-2xl shadow-sm border border-[#E2E8F0]">
              <h3 className="text-xl font-bold text-[#0F172A] mb-6 flex items-center gap-2">
                <MonitorSmartphone className="w-6 h-6 text-[#3B82F6]" />
                Alur Online
              </h3>
              <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-[#E2E8F0] before:via-[#3B82F6] before:to-[#E2E8F0]">
                {(settings.alur_online || []).map((step, idx) => (
                  <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-[#3B82F6] text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 font-bold text-sm">
                      {idx + 1}
                    </div>
                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] shadow-sm">
                      <p className="font-semibold text-[#1E293B] text-sm">{step}</p>
                    </div>
                  </div>
                ))}
              </div>
            </SlideUp>

            <SlideUp delay={0.4} className="bg-white p-6 rounded-2xl shadow-sm border border-[#E2E8F0]">
              <h3 className="text-xl font-bold text-[#0F172A] mb-6 flex items-center gap-2">
                <MapPin className="w-6 h-6 text-[#10B981]" />
                Alur Offline
              </h3>
              <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-[#E2E8F0] before:via-[#10B981] before:to-[#E2E8F0]">
                {(settings.alur_offline || []).map((step, idx) => (
                  <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-[#10B981] text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 font-bold text-sm">
                      {idx + 1}
                    </div>
                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] shadow-sm">
                      <p className="font-semibold text-[#1E293B] text-sm">{step}</p>
                    </div>
                  </div>
                ))}
              </div>
            </SlideUp>
          </div>
        </div>
      </div>

      <PSBInformasiDownloadSection />
      
      <PSBInformasiContactSection />

      <div className="bg-white py-16 px-4 border-t border-[#E2E8F0]">
        <div className="container mx-auto max-w-5xl">
          {/* Kontak & FAQ */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <SlideUp delay={0.5} className="md:col-span-1 space-y-6">
              <div className="bg-[#F8FAFC] p-6 rounded-2xl shadow-sm border border-[#E2E8F0]">
                <h3 className="text-lg font-bold text-[#0F172A] mb-4">Informasi Tambahan</h3>
                <ul className="space-y-4">
                  <li className="flex items-start gap-3 text-sm text-[#64748B]">
                    <Mail className="w-5 h-5 text-[#3B82F6] shrink-0" />
                    <span>{settings.kontak?.email || 'alhamidcintamulyaa@gmail.com'}</span>
                  </li>
                  <li className="flex items-start gap-3 text-sm text-[#64748B]">
                    <Phone className="w-5 h-5 text-[#3B82F6] shrink-0" />
                    <span>{settings.kontak?.whatsapp || '+62 812-3456-7890'}</span>
                  </li>
                  <li className="flex items-start gap-3 text-sm text-[#64748B]">
                    <MapPin className="w-5 h-5 text-[#3B82F6] shrink-0" />
                    <span>{settings.kontak?.alamat || '-'}</span>
                  </li>
                  <li className="flex items-start gap-3 text-sm text-[#64748B]">
                    <Clock className="w-5 h-5 text-[#3B82F6] shrink-0" />
                    <span>{settings.kontak?.jam_operasional || '-'}</span>
                  </li>
                </ul>
              </div>
            </SlideUp>

            <SlideUp delay={0.6} className="md:col-span-2">
              <div className="bg-[#F8FAFC] p-6 rounded-2xl shadow-sm border border-[#E2E8F0]">
                <h3 className="text-xl font-bold text-[#0F172A] mb-6">Tanya Jawab (FAQ)</h3>
                <div className="space-y-3">
                  {faqs.map((faq, idx) => (
                    <div key={faq.id} className="border border-[#E2E8F0] rounded-xl overflow-hidden">
                      <button
                        onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                        className="w-full p-4 flex justify-between items-center bg-white hover:bg-[#F1F5F9] transition-colors text-left"
                      >
                        <span className="font-semibold text-[#1E293B] text-sm pr-4">{faq.pertanyaan}</span>
                        {openFaq === idx ? <ChevronUp className="w-5 h-5 text-[#64748B]" /> : <ChevronDown className="w-5 h-5 text-[#64748B]" />}
                      </button>
                      {openFaq === idx && (
                        <div className="p-4 bg-white border-t border-[#E2E8F0]">
                          <p className="text-sm text-[#64748B] leading-relaxed">{faq.jawaban}</p>
                        </div>
                      )}
                    </div>
                  ))}
                  {faqs.length === 0 && !loading && (
                    <p className="text-sm text-[#64748B]">Belum ada FAQ.</p>
                  )}
                </div>
              </div>
            </SlideUp>
          </div>
        </div>
      </div>
      <PSBBottomNavigation />
    </div>
  );
};

export default PSBInformasiPage;