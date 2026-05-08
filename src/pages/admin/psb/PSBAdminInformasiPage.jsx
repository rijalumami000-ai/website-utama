import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { SlideUp } from '@/components/ui/AnimationUtilities';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Edit, Trash2, Save } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import PSBAdminBrosurSection from '@/components/admin/psb/PSBAdminBrosurSection';
import PSBAdminKontakSection from '@/components/admin/psb/PSBAdminKontakSection';

const PSBAdminInformasiPage = () => {
  const { toast } = useToast();
  const [faqs, setFaqs] = useState([]);
  const [jadwalPemberangkatan, setJadwalPemberangkatan] = useState([]);
  const [gelombangList, setGelombangList] = useState([]);
  const [settings, setSettings] = useState({ 
    kontak: { email: '', whatsapp: '', telepon: '', alamat: '', jam_operasional: '' },
    alur_online: [],
    alur_offline: []
  });
  const [backgroundImages, setBackgroundImages] = useState({
    background_image_home_psb: '',
    background_image_home_website: ''
  });
  const [loading, setLoading] = useState(true);

  // Modals state
  const [faqModal, setFaqModal] = useState({ open: false, data: { pertanyaan: '', jawaban: '', urutan: 0 } });
  const [jadwalModal, setJadwalModal] = useState({ open: false, data: { gelombang_id: '', tanggal_pemberangkatan: '', lokasi: '', keterangan: '' } });
  const [gelombangModal, setGelombangModal] = useState({ open: false, data: { nama_gelombang: '', kuota: 0, tanggal_mulai: '', tanggal_selesai: '', status: 'Aktif' } });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [faqRes, settingsRes, metadataRes, jadwalRes, gelombangRes] = await Promise.all([
        supabase.from('psb_faq').select('*').order('urutan', { ascending: true }),
        supabase.from('psb_settings').select('*'),
        supabase.from('page_metadata').select('background_image_home_psb, background_image_home_website').eq('page_name', 'home').maybeSingle(),
        supabase.from('psb_jadwal_pemberangkatan').select('*, gelombang:gelombang_id(nama_gelombang)').order('tanggal_pemberangkatan', { ascending: true }),
        supabase.from('gelombang').select('*').order('created_at', { ascending: true })
      ]);

      if (faqRes.data) setFaqs(faqRes.data);
      if (jadwalRes.data) setJadwalPemberangkatan(jadwalRes.data);
      if (gelombangRes.data) setGelombangList(gelombangRes.data);

      if (settingsRes.data) {
        let newSettings = { ...settings };
        settingsRes.data.forEach(s => {
          if (newSettings[s.setting_key] !== undefined) {
            newSettings[s.setting_key] = s.setting_value;
          }
        });
        setSettings(newSettings);
      }

      if (metadataRes.data) {
        setBackgroundImages({
          background_image_home_psb: metadataRes.data.background_image_home_psb || '',
          background_image_home_website: metadataRes.data.background_image_home_website || ''
        });
      }
    } catch (err) {
      console.error(err);
      toast({ variant: 'destructive', title: 'Error', description: 'Gagal memuat data.' });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async () => {
    try {
      const updates = Object.keys(settings).map(key => ({
        setting_key: key,
        setting_value: settings[key],
        updated_at: new Date()
      }));

      for (let update of updates) {
        const { error } = await supabase
          .from('psb_settings')
          .upsert(update, { onConflict: 'setting_key' });
        if (error) throw error;
      }
      
      // Save metadata backgrounds
      const { error: metaError } = await supabase.from('page_metadata').update({
        background_image_home_psb: backgroundImages.background_image_home_psb,
        background_image_home_website: backgroundImages.background_image_home_website
      }).eq('page_name', 'home');

      if (metaError) throw metaError;

      toast({ title: 'Sukses', description: 'Pengaturan berhasil disimpan.' });
    } catch (err) {
      console.error(err);
      toast({ variant: 'destructive', title: 'Error', description: 'Gagal menyimpan pengaturan.' });
    }
  };

  const handleSaveGelombang = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        nama_gelombang: gelombangModal.data.nama_gelombang,
        kuota: gelombangModal.data.kuota,
        tanggal_mulai: gelombangModal.data.tanggal_mulai || null,
        tanggal_selesai: gelombangModal.data.tanggal_selesai || null,
        status: gelombangModal.data.status
      };

      if (gelombangModal.data.id) {
        const { error } = await supabase.from('gelombang').update(payload).eq('id', gelombangModal.data.id);
        if (error) throw error;
        toast({ title: 'Sukses', description: 'Gelombang berhasil diupdate.' });
      } else {
        const { error } = await supabase.from('gelombang').insert([payload]);
        if (error) throw error;
        toast({ title: 'Sukses', description: 'Gelombang berhasil ditambahkan.' });
      }
      setGelombangModal({ open: false, data: { nama_gelombang: '', kuota: 0, tanggal_mulai: '', tanggal_selesai: '', status: 'Aktif' } });
      fetchData();
    } catch (err) {
      toast({ variant: 'destructive', title: 'Error', description: 'Gagal menyimpan data gelombang.' });
    }
  };

  const handleDeleteGelombang = async (id) => {
    if (!confirm('Hapus gelombang ini? Semua data pendaftaran terkait mungkin akan terpengaruh.')) return;
    try {
      const { error } = await supabase.from('gelombang').delete().eq('id', id);
      if (error) throw error;
      toast({ title: 'Sukses', description: 'Gelombang berhasil dihapus.' });
      fetchData();
    } catch (err) {
      toast({ variant: 'destructive', title: 'Error', description: 'Gagal menghapus gelombang. Pastikan tidak ada data yang terkait dengannya.' });
    }
  };

  const handleSaveJadwal = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        gelombang_id: jadwalModal.data.gelombang_id,
        tanggal_pemberangkatan: jadwalModal.data.tanggal_pemberangkatan || null,
        lokasi: jadwalModal.data.lokasi,
        keterangan: jadwalModal.data.keterangan
      };

      if (jadwalModal.data.id) {
        const { error } = await supabase.from('psb_jadwal_pemberangkatan').update({
          ...payload,
          updated_at: new Date()
        }).eq('id', jadwalModal.data.id);
        if (error) throw error;
        toast({ title: 'Sukses', description: 'Jadwal pemberangkatan berhasil diupdate.' });
      } else {
        const { error } = await supabase.from('psb_jadwal_pemberangkatan').insert([payload]);
        if (error) throw error;
        toast({ title: 'Sukses', description: 'Jadwal pemberangkatan berhasil ditambahkan.' });
      }
      setJadwalModal({ open: false, data: { gelombang_id: '', tanggal_pemberangkatan: '', lokasi: '', keterangan: '' } });
      fetchData();
    } catch (err) {
      toast({ variant: 'destructive', title: 'Error', description: 'Gagal menyimpan jadwal pemberangkatan.' });
    }
  };

  const handleDeleteJadwal = async (id) => {
    if (!confirm('Hapus jadwal pemberangkatan ini?')) return;
    try {
      const { error } = await supabase.from('psb_jadwal_pemberangkatan').delete().eq('id', id);
      if (error) throw error;
      toast({ title: 'Sukses', description: 'Jadwal berhasil dihapus.' });
      fetchData();
    } catch (err) {
      toast({ variant: 'destructive', title: 'Error', description: 'Gagal menghapus jadwal.' });
    }
  };

  const handleSaveFaq = async (e) => {
    e.preventDefault();
    try {
      if (faqModal.data.id) {
        const { error } = await supabase.from('psb_faq').update({
          pertanyaan: faqModal.data.pertanyaan,
          jawaban: faqModal.data.jawaban,
          urutan: faqModal.data.urutan,
          updated_at: new Date()
        }).eq('id', faqModal.data.id);
        if (error) throw error;
        toast({ title: 'Sukses', description: 'FAQ berhasil diupdate.' });
      } else {
        const { error } = await supabase.from('psb_faq').insert([{
          pertanyaan: faqModal.data.pertanyaan,
          jawaban: faqModal.data.jawaban,
          urutan: faqModal.data.urutan
        }]);
        if (error) throw error;
        toast({ title: 'Sukses', description: 'FAQ berhasil ditambahkan.' });
      }
      setFaqModal({ open: false, data: { pertanyaan: '', jawaban: '', urutan: 0 } });
      fetchData();
    } catch (err) {
      toast({ variant: 'destructive', title: 'Error', description: 'Gagal menyimpan FAQ.' });
    }
  };

  const handleDeleteFaq = async (id) => {
    if (!confirm('Hapus FAQ ini?')) return;
    try {
      const { error } = await supabase.from('psb_faq').delete().eq('id', id);
      if (error) throw error;
      toast({ title: 'Sukses', description: 'FAQ berhasil dihapus.' });
      fetchData();
    } catch (err) {
      toast({ variant: 'destructive', title: 'Error', description: 'Gagal menghapus FAQ.' });
    }
  };

  return (
    <div className="space-y-8 font-poppins pb-10">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-[#0F172A]">Informasi PSB & Pengaturan</h1>
        <Button onClick={handleSaveSettings} className="bg-[#3B82F6] hover:bg-[#1E40AF]">
          <Save className="w-4 h-4 mr-2" /> Simpan Pengaturan
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Kontak */}
        <SlideUp className="bg-white p-6 rounded-xl border border-[#E2E8F0] shadow-sm">
          <h2 className="text-lg font-bold text-[#0F172A] mb-4 border-b border-[#E2E8F0] pb-2">Kontak Informasi Dasar</h2>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Email</Label>
              <Input value={settings.kontak.email || ''} onChange={e => setSettings({...settings, kontak: {...settings.kontak, email: e.target.value}})} />
            </div>
            <div className="space-y-2">
              <Label>WhatsApp Utama</Label>
              <Input value={settings.kontak.whatsapp || ''} onChange={e => setSettings({...settings, kontak: {...settings.kontak, whatsapp: e.target.value}})} />
            </div>
            <div className="space-y-2">
              <Label>Alamat Lengkap</Label>
              <Textarea value={settings.kontak.alamat || ''} onChange={e => setSettings({...settings, kontak: {...settings.kontak, alamat: e.target.value}})} />
            </div>
            <div className="space-y-2">
              <Label>Jam Operasional</Label>
              <Input value={settings.kontak.jam_operasional || ''} onChange={e => setSettings({...settings, kontak: {...settings.kontak, jam_operasional: e.target.value}})} />
            </div>
          </div>
        </SlideUp>

        {/* Pengaturan Background */}
        <SlideUp delay={0.1} className="bg-white p-6 rounded-xl border border-[#E2E8F0] shadow-sm">
          <h2 className="text-lg font-bold text-[#0F172A] mb-4 border-b border-[#E2E8F0] pb-2">Pengaturan Background Hero</h2>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>URL Background Home Website Utama</Label>
              <Input 
                placeholder="https://..." 
                value={backgroundImages.background_image_home_website} 
                onChange={e => setBackgroundImages({...backgroundImages, background_image_home_website: e.target.value})} 
              />
              <p className="text-xs text-[#64748B]">Link gambar untuk latar belakang halaman utama web pesantren.</p>
            </div>
            <div className="space-y-2">
              <Label>URL Background Home PSB</Label>
              <Input 
                placeholder="https://..." 
                value={backgroundImages.background_image_home_psb} 
                onChange={e => setBackgroundImages({...backgroundImages, background_image_home_psb: e.target.value})} 
              />
              <p className="text-xs text-[#64748B]">Link gambar untuk latar belakang halaman utama PSB.</p>
            </div>
          </div>
        </SlideUp>

        {/* Alur JSON */}
        <SlideUp delay={0.2} className="bg-white p-6 rounded-xl border border-[#E2E8F0] shadow-sm lg:col-span-2">
          <h2 className="text-lg font-bold text-[#0F172A] mb-4 border-b border-[#E2E8F0] pb-2">Alur Pendaftaran (JSON Array)</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Alur Online</Label>
              <Textarea rows={4} value={JSON.stringify(settings.alur_online, null, 2)} onChange={e => {
                try {
                  setSettings({...settings, alur_online: JSON.parse(e.target.value)});
                } catch(err) {}
              }} />
              <p className="text-xs text-[#64748B]">Format: ["Langkah 1", "Langkah 2"]</p>
            </div>
            <div className="space-y-2">
              <Label>Alur Offline</Label>
              <Textarea rows={4} value={JSON.stringify(settings.alur_offline, null, 2)} onChange={e => {
                try {
                  setSettings({...settings, alur_offline: JSON.parse(e.target.value)});
                } catch(err) {}
              }} />
            </div>
          </div>
        </SlideUp>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SlideUp delay={0.3} className="w-full">
          <PSBAdminBrosurSection />
        </SlideUp>
        <SlideUp delay={0.4} className="w-full">
          <PSBAdminKontakSection />
        </SlideUp>
      </div>

      {/* Gelombang Management */}
      <SlideUp delay={0.42} className="bg-white p-6 rounded-xl border border-[#E2E8F0] shadow-sm">
        <div className="flex justify-between items-center mb-4 border-b border-[#E2E8F0] pb-2">
          <h2 className="text-lg font-bold text-[#0F172A]">Kelola Gelombang Pendaftaran</h2>
          <Dialog open={gelombangModal.open} onOpenChange={(open) => setGelombangModal({...gelombangModal, open})}>
            <DialogTrigger asChild>
              <Button size="sm" onClick={() => setGelombangModal({ open: true, data: { nama_gelombang: '', kuota: 0, tanggal_mulai: '', tanggal_selesai: '', status: 'Aktif' }})}>
                <Plus className="w-4 h-4 mr-1" /> Tambah Gelombang
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{gelombangModal.data.id ? 'Edit Gelombang' : 'Tambah Gelombang'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSaveGelombang} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label>Nama Gelombang</Label>
                  <Input value={gelombangModal.data.nama_gelombang} onChange={e => setGelombangModal({...gelombangModal, data: {...gelombangModal.data, nama_gelombang: e.target.value}})} required />
                </div>
                <div className="space-y-2">
                  <Label>Kuota</Label>
                  <Input type="number" value={gelombangModal.data.kuota} onChange={e => setGelombangModal({...gelombangModal, data: {...gelombangModal.data, kuota: parseInt(e.target.value)}})} required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Tanggal Mulai</Label>
                    <Input type="date" value={gelombangModal.data.tanggal_mulai} onChange={e => setGelombangModal({...gelombangModal, data: {...gelombangModal.data, tanggal_mulai: e.target.value}})} required />
                  </div>
                  <div className="space-y-2">
                    <Label>Tanggal Selesai</Label>
                    <Input type="date" value={gelombangModal.data.tanggal_selesai} onChange={e => setGelombangModal({...gelombangModal, data: {...gelombangModal.data, tanggal_selesai: e.target.value}})} required />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <select 
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={gelombangModal.data.status} 
                    onChange={e => setGelombangModal({...gelombangModal, data: {...gelombangModal.data, status: e.target.value}})} 
                    required
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Ditutup">Ditutup</option>
                  </select>
                </div>
                <Button type="submit" className="w-full">Simpan Gelombang</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F8FAFC] text-[#1E293B]">
              <tr>
                <th className="p-3">Nama Gelombang</th>
                <th className="p-3">Kuota</th>
                <th className="p-3">Periode</th>
                <th className="p-3">Status</th>
                <th className="p-3">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {gelombangList.map(gelombang => (
                <tr key={gelombang.id} className="border-b border-[#E2E8F0] hover:bg-[#F8FAFC]">
                  <td className="p-3 font-semibold">{gelombang.nama_gelombang}</td>
                  <td className="p-3">{gelombang.kuota}</td>
                  <td className="p-3 text-xs">
                    {gelombang.tanggal_mulai ? new Date(gelombang.tanggal_mulai).toLocaleDateString('id-ID') : '-'} s/d <br/>
                    {gelombang.tanggal_selesai ? new Date(gelombang.tanggal_selesai).toLocaleDateString('id-ID') : '-'}
                  </td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${gelombang.status === 'Aktif' ? 'bg-[#ECFDF5] text-[#10B981]' : 'bg-[#F1F5F9] text-[#64748B]'}`}>
                      {gelombang.status}
                    </span>
                  </td>
                  <td className="p-3 flex gap-2">
                    <Button variant="ghost" size="sm" onClick={() => setGelombangModal({ open: true, data: gelombang })}><Edit className="w-4 h-4 text-[#3B82F6]"/></Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDeleteGelombang(gelombang.id)}><Trash2 className="w-4 h-4 text-[#EF4444]"/></Button>
                  </td>
                </tr>
              ))}
              {gelombangList.length === 0 && !loading && (
                 <tr><td colSpan="5" className="p-4 text-center text-[#64748B]">Belum ada gelombang pendaftaran.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </SlideUp>

      {/* Jadwal Pemberangkatan Management */}
      <SlideUp delay={0.45} className="bg-white p-6 rounded-xl border border-[#E2E8F0] shadow-sm">
        <div className="flex justify-between items-center mb-4 border-b border-[#E2E8F0] pb-2">
          <h2 className="text-lg font-bold text-[#0F172A]">Kelola Jadwal Pemberangkatan</h2>
          <Dialog open={jadwalModal.open} onOpenChange={(open) => setJadwalModal({...jadwalModal, open})}>
            <DialogTrigger asChild>
              <Button size="sm" onClick={() => setJadwalModal({ open: true, data: { gelombang_id: '', tanggal_pemberangkatan: '', lokasi: '', keterangan: '' }})}>
                <Plus className="w-4 h-4 mr-1" /> Tambah Jadwal
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{jadwalModal.data.id ? 'Edit Jadwal' : 'Tambah Jadwal'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSaveJadwal} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label>Gelombang</Label>
                  <select 
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={jadwalModal.data.gelombang_id} 
                    onChange={e => setJadwalModal({...jadwalModal, data: {...jadwalModal.data, gelombang_id: e.target.value}})} 
                    required
                  >
                    <option value="">Pilih Gelombang</option>
                    {gelombangList.map(g => (
                      <option key={g.id} value={g.id}>{g.nama_gelombang}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Tanggal Pemberangkatan</Label>
                  <Input type="date" value={jadwalModal.data.tanggal_pemberangkatan} onChange={e => setJadwalModal({...jadwalModal, data: {...jadwalModal.data, tanggal_pemberangkatan: e.target.value}})} />
                </div>
                <div className="space-y-2">
                  <Label>Lokasi Kumpul</Label>
                  <Input value={jadwalModal.data.lokasi} onChange={e => setJadwalModal({...jadwalModal, data: {...jadwalModal.data, lokasi: e.target.value}})} />
                </div>
                <div className="space-y-2">
                  <Label>Keterangan Tambahan</Label>
                  <Textarea value={jadwalModal.data.keterangan} onChange={e => setJadwalModal({...jadwalModal, data: {...jadwalModal.data, keterangan: e.target.value}})} rows={3} />
                </div>
                <Button type="submit" className="w-full">Simpan Jadwal</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F8FAFC] text-[#1E293B]">
              <tr>
                <th className="p-3">Gelombang</th>
                <th className="p-3">Tanggal</th>
                <th className="p-3">Lokasi</th>
                <th className="p-3">Keterangan</th>
                <th className="p-3">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {jadwalPemberangkatan.map(jadwal => (
                <tr key={jadwal.id} className="border-b border-[#E2E8F0] hover:bg-[#F8FAFC]">
                  <td className="p-3 font-semibold">{jadwal.gelombang?.nama_gelombang}</td>
                  <td className="p-3">{jadwal.tanggal_pemberangkatan ? new Date(jadwal.tanggal_pemberangkatan).toLocaleDateString('id-ID') : '-'}</td>
                  <td className="p-3">{jadwal.lokasi}</td>
                  <td className="p-3">{jadwal.keterangan}</td>
                  <td className="p-3 flex gap-2">
                    <Button variant="ghost" size="sm" onClick={() => setJadwalModal({ open: true, data: jadwal })}><Edit className="w-4 h-4 text-[#3B82F6]"/></Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDeleteJadwal(jadwal.id)}><Trash2 className="w-4 h-4 text-[#EF4444]"/></Button>
                  </td>
                </tr>
              ))}
              {jadwalPemberangkatan.length === 0 && !loading && (
                 <tr><td colSpan="5" className="p-4 text-center text-[#64748B]">Belum ada jadwal pemberangkatan.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </SlideUp>

      {/* FAQ Management */}
      <SlideUp delay={0.5} className="bg-white p-6 rounded-xl border border-[#E2E8F0] shadow-sm">
        <div className="flex justify-between items-center mb-4 border-b border-[#E2E8F0] pb-2">
          <h2 className="text-lg font-bold text-[#0F172A]">Kelola FAQ</h2>
          <Dialog open={faqModal.open} onOpenChange={(open) => setFaqModal({...faqModal, open})}>
            <DialogTrigger asChild>
              <Button size="sm" onClick={() => setFaqModal({ open: true, data: { pertanyaan: '', jawaban: '', urutan: 0 }})}>
                <Plus className="w-4 h-4 mr-1" /> Tambah FAQ
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{faqModal.data.id ? 'Edit FAQ' : 'Tambah FAQ'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSaveFaq} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label>Pertanyaan</Label>
                  <Input value={faqModal.data.pertanyaan} onChange={e => setFaqModal({...faqModal, data: {...faqModal.data, pertanyaan: e.target.value}})} required />
                </div>
                <div className="space-y-2">
                  <Label>Jawaban</Label>
                  <Textarea value={faqModal.data.jawaban} onChange={e => setFaqModal({...faqModal, data: {...faqModal.data, jawaban: e.target.value}})} required rows={4} />
                </div>
                <div className="space-y-2">
                  <Label>Urutan Tampil</Label>
                  <Input type="number" value={faqModal.data.urutan} onChange={e => setFaqModal({...faqModal, data: {...faqModal.data, urutan: parseInt(e.target.value)}})} required />
                </div>
                <Button type="submit" className="w-full">Simpan FAQ</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F8FAFC] text-[#1E293B]">
              <tr>
                <th className="p-3">Urutan</th>
                <th className="p-3">Pertanyaan</th>
                <th className="p-3">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {faqs.map(faq => (
                <tr key={faq.id} className="border-b border-[#E2E8F0] hover:bg-[#F8FAFC]">
                  <td className="p-3 font-semibold">{faq.urutan}</td>
                  <td className="p-3">{faq.pertanyaan}</td>
                  <td className="p-3 flex gap-2">
                    <Button variant="ghost" size="sm" onClick={() => setFaqModal({ open: true, data: faq })}><Edit className="w-4 h-4 text-[#3B82F6]"/></Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDeleteFaq(faq.id)}><Trash2 className="w-4 h-4 text-[#EF4444]"/></Button>
                  </td>
                </tr>
              ))}
              {faqs.length === 0 && !loading && (
                 <tr><td colSpan="3" className="p-4 text-center text-[#64748B]">Belum ada FAQ.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </SlideUp>
    </div>
  );
};

export default PSBAdminInformasiPage;