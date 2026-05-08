import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { SlideUp } from '@/components/ui/AnimationUtilities';
import { Plus, Edit, Trash2, Save, X, MessageSquare, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

const MessageTemplateSettingsPage = () => {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [currentTemplate, setCurrentTemplate] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showVars, setShowVars] = useState(false);
  const { toast } = useToast();

  const defaultForm = { template_name: '', template_type: 'confirmation', message_template: '', is_active: true };
  const [formData, setFormData] = useState(defaultForm);

  const variables = [
    { name: '{no_pendaftaran}', desc: 'Nomor pendaftaran resmi' },
    { name: '{nama}', desc: 'Nama lengkap santri' },
    { name: '{jenis_kelamin}', desc: 'Jenis kelamin' },
    { name: '{tanggal_lahir}', desc: 'Tanggal lahir santri' },
    { name: '{tempat_lahir}', desc: 'Tempat lahir santri' },
    { name: '{alamat}', desc: 'Alamat lengkap tempat tinggal' },
    { name: '{no_hp}', desc: 'Nomor WhatsApp aktif wali' },
    { name: '{email}', desc: 'Alamat email pendaftar' },
    { name: '{nama_ayah}', desc: 'Nama lengkap ayah' },
    { name: '{pekerjaan_ayah}', desc: 'Pekerjaan ayah' },
    { name: '{no_hp_ayah}', desc: 'Nomor WA ayah' },
    { name: '{nama_ibu}', desc: 'Nama lengkap ibu' },
    { name: '{pekerjaan_ibu}', desc: 'Pekerjaan ibu' },
    { name: '{no_hp_ibu}', desc: 'Nomor WA ibu' },
    { name: '{nama_wali}', desc: 'Nama lengkap wali' },
    { name: '{pekerjaan_wali}', desc: 'Pekerjaan wali' },
    { name: '{no_hp_wali}', desc: 'Nomor WA wali' },
    { name: '{nama_sekolah}', desc: 'Nama asal sekolah' },
    { name: '{kelas}', desc: 'Kelas di sekolah asal' },
    { name: '{nilai_rata_rata}', desc: 'Nilai rata-rata rapor' },
    { name: '{prestasi}', desc: 'Prestasi yang dimiliki' },
    { name: '{asal_pendaftaran}', desc: 'Tipe pendaftaran (Online/Offline)' },
    { name: '{tanggal_pendaftaran}', desc: 'Tanggal pendaftaran dilakukan' },
    { name: '{gelombang}', desc: 'Nama gelombang pendaftaran' },
    { name: '{status}', desc: 'Status pendaftaran saat ini' },
    { name: '{catatan}', desc: 'Catatan tambahan pendaftar' },
    { name: '{nama_pesantren}', desc: 'Nama Pesantren (Al-Hamid)' },
    { name: '{asal_sekolah}', desc: 'Alias variabel asal sekolah' },
  ];

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from('psb_message_templates').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      setTemplates(data || []);
    } catch (err) {
      toast({ variant: 'destructive', title: 'Error', description: 'Gagal memuat template pesan.' });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (template = null) => {
    if (template) {
      setFormData(template);
      setCurrentTemplate(template);
    } else {
      setFormData(defaultForm);
      setCurrentTemplate(null);
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (currentTemplate) {
        const { error } = await supabase.from('psb_message_templates').update({
          template_name: formData.template_name,
          template_type: formData.template_type,
          message_template: formData.message_template,
          is_active: formData.is_active,
          updated_at: new Date()
        }).eq('id', currentTemplate.id);
        if (error) throw error;
        toast({ title: 'Berhasil', description: 'Template diubah.' });
      } else {
        const { error } = await supabase.from('psb_message_templates').insert([formData]);
        if (error) throw error;
        toast({ title: 'Berhasil', description: 'Template ditambahkan.' });
      }
      setIsModalOpen(false);
      fetchTemplates();
    } catch (err) {
      toast({ variant: 'destructive', title: 'Gagal', description: err.message });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    setIsSaving(true);
    try {
      const { error } = await supabase.from('psb_message_templates').delete().eq('id', currentTemplate.id);
      if (error) throw error;
      toast({ title: 'Berhasil', description: 'Template dihapus.' });
      setDeleteModalOpen(false);
      fetchTemplates();
    } catch (err) {
      toast({ variant: 'destructive', title: 'Gagal', description: err.message });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 font-poppins">
      <SlideUp className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-[#0F172A] flex items-center gap-2">
          <MessageSquare className="w-6 h-6 text-green-500" /> Pengaturan Template Pesan WhatsApp
        </h1>
        <Button onClick={() => handleOpenModal()} className="bg-green-600 hover:bg-green-700 font-bold text-white shadow-md">
          <Plus className="w-4 h-4 mr-2" /> Tambah Template
        </Button>
      </SlideUp>

      <SlideUp delay={0.2} className="bg-white rounded-xl shadow-lg border border-[#E2E8F0] p-6 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F8FAFC] text-[#1E293B] border-b border-[#E2E8F0]">
              <tr>
                <th className="px-4 py-3 font-semibold">Nama Template</th>
                <th className="px-4 py-3 font-semibold">Tipe</th>
                <th className="px-4 py-3 font-semibold">Preview Pesan</th>
                <th className="px-4 py-3 font-semibold text-center">Status</th>
                <th className="px-4 py-3 font-semibold text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                 Array.from({ length: 3 }).map((_, idx) => (
                  <tr key={idx} className="border-b"><td colSpan="5" className="px-4 py-3"><Skeleton className="h-10 w-full" /></td></tr>
                 ))
              ) : templates.length === 0 ? (
                <tr><td colSpan="5" className="text-center py-8 text-slate-500">Tidak ada template ditemukan.</td></tr>
              ) : (
                templates.map(item => (
                  <tr key={item.id} className="border-b border-[#E2E8F0] hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-4 font-bold text-slate-800">{item.template_name}</td>
                    <td className="px-4 py-4"><span className="bg-slate-100 text-slate-600 px-2 py-1 rounded-full text-xs font-medium">{item.template_type}</span></td>
                    <td className="px-4 py-4 text-slate-600 text-xs max-w-xs truncate" title={item.message_template}>{item.message_template}</td>
                    <td className="px-4 py-4 text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${item.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {item.is_active ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="px-4 py-4 flex gap-2 justify-center">
                      <Button variant="ghost" size="sm" onClick={() => handleOpenModal(item)} className="text-blue-600 hover:bg-blue-50 h-8 w-8 p-0"><Edit className="w-4 h-4"/></Button>
                      <Button variant="ghost" size="sm" onClick={() => { setCurrentTemplate(item); setDeleteModalOpen(true); }} className="text-red-600 hover:bg-red-50 h-8 w-8 p-0"><Trash2 className="w-4 h-4"/></Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </SlideUp>

      {/* Variable Reference Section - Task 2 */}
      <SlideUp delay={0.4} className="bg-white rounded-xl shadow-lg border border-blue-100 overflow-hidden">
        <button 
          onClick={() => setShowVars(!showVars)}
          className="w-full flex justify-between items-center p-4 bg-blue-50 hover:bg-blue-100 transition-colors"
        >
          <div className="flex items-center gap-2 text-blue-800 font-bold">
            <AlertCircle className="w-5 h-5" /> Panduan Variabel Pesan (28 Variabel)
          </div>
          {showVars ? <ChevronUp className="w-5 h-5 text-blue-600" /> : <ChevronDown className="w-5 h-5 text-blue-600" />}
        </button>
        {showVars && (
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 border-t border-blue-100">
            {variables.map((v, i) => (
              <div key={i} className="flex flex-col p-2 rounded hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-all">
                <code className="text-blue-700 font-bold text-sm">{v.name}</code>
                <span className="text-xs text-slate-500">{v.desc}</span>
              </div>
            ))}
          </div>
        )}
      </SlideUp>

      {/* Form Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-2xl font-poppins">
          <DialogHeader><DialogTitle>{currentTemplate ? 'Edit Template' : 'Tambah Template Baru'}</DialogTitle></DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nama Template</Label>
                <Input required value={formData.template_name} onChange={(e) => setFormData({...formData, template_name: e.target.value})} className="border-slate-300 text-slate-900" />
              </div>
              <div className="space-y-2">
                <Label>Tipe Template</Label>
                <Select value={formData.template_type} onValueChange={(v) => setFormData({...formData, template_type: v})}>
                  <SelectTrigger className="text-slate-900"><SelectValue/></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="confirmation">Konfirmasi (Pendaftaran Baru)</SelectItem>
                    <SelectItem value="reminder">Pengingat (Lengkapi Berkas)</SelectItem>
                    <SelectItem value="acceptance">Penerimaan (Diterima)</SelectItem>
                    <SelectItem value="rejection">Penolakan (Tidak Diterima)</SelectItem>
                    <SelectItem value="other">Lainnya</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Pesan Template</Label>
              <textarea 
                required 
                rows={8}
                className="w-full border border-slate-300 rounded-md p-3 text-sm focus:ring-2 focus:ring-green-500 text-slate-900"
                value={formData.message_template}
                onChange={(e) => setFormData({...formData, message_template: e.target.value})}
                placeholder="Halo {nama}, pendaftaran Anda di {nama_pesantren} dengan nomor {no_pendaftaran} sedang kami proses..."
              />
              <p className="text-[10px] text-slate-400 italic">Tips: Gunakan variabel seperti {'{nama}'} agar pesan personal.</p>
            </div>

            <div className="flex items-center gap-2">
              <input type="checkbox" id="isActive" checked={formData.is_active} onChange={(e) => setFormData({...formData, is_active: e.target.checked})} className="rounded text-green-600" />
              <Label htmlFor="isActive" className="cursor-pointer">Aktifkan Template</Label>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Batal</Button>
              <Button type="submit" disabled={isSaving} className="bg-green-600 hover:bg-green-700 text-white">
                <Save className="w-4 h-4 mr-2" /> {isSaving ? 'Menyimpan...' : 'Simpan Template'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Modal */}
      <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle className="text-red-600">Hapus Template</DialogTitle></DialogHeader>
          <div className="py-4 text-slate-700">Yakin ingin menghapus template <strong>{currentTemplate?.template_name}</strong>? Tindakan ini tidak dapat dibatalkan.</div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteModalOpen(false)}>Batal</Button>
            <Button onClick={handleDelete} disabled={isSaving} className="bg-red-600 hover:bg-red-700 text-white">Hapus Permanen</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MessageTemplateSettingsPage;