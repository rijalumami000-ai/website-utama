import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { useMultiStepForm } from '@/hooks/useMultiStepForm';
import { motion, AnimatePresence } from 'framer-motion';
import { getActiveGelombang } from '@/services/psbService';
import DateInputIndonesian from './DateInputIndonesian';

const INITIAL_DATA = {
  nama_santri: '', 
  nik: '', 
  jenis_kelamin: '', 
  tempat_lahir: '', 
  tanggal_lahir: '',
  asal_sekolah: '', 
  alamat_lengkap: '', 
  jenjang_pendidikan: '', 
  riwayat_pondok: '',
  nama_pondok: '', 
  alamat_pondok: '',
  nama_ayah: '', 
  pekerjaan_ayah: '',
  nomor_wa_ayah: '', 
  nama_ibu: '', 
  pekerjaan_ibu: '',
  nomor_wa_ibu: '',
  nama_wali: '', 
  pekerjaan_wali: '',
  nomor_wa_wali: '',
  psb_gelombang_id: '',
  catatan: '' 
};

const RegistrationFormMultiStep = ({ onSubmit, isSubmitting, initialData = null, isOffline = false }) => {
  const { toast } = useToast();
  const [activeGelombangList, setActiveGelombangList] = useState([]);
  const [loadingGelombang, setLoadingGelombang] = useState(true);

  const effectiveInitialData = initialData ? { ...INITIAL_DATA, ...initialData } : INITIAL_DATA;

  const {
    currentStep, formData, handleChange, handleSelectChange, nextStep, prevStep, isFirstStep, isLastStep
  } = useMultiStepForm(5, effectiveInitialData);

  useEffect(() => {
    const fetchGelombang = async () => {
      setLoadingGelombang(true);
      const { success, data, error } = await getActiveGelombang();
      
      if (success) {
        setActiveGelombangList(data || []);
        if (!formData.psb_gelombang_id && data && data.length > 0 && !initialData) {
          handleSelectChange('psb_gelombang_id', data[0].id);
        }
      } else {
        toast({ variant: "destructive", title: "Error", description: "Gagal memuat data gelombang: " + error });
      }
      setLoadingGelombang(false);
    };
    fetchGelombang();
  }, []);

  const validateStep = () => {
    if (currentStep === 1) {
      if (!formData.nama_santri || !formData.nik || !formData.jenis_kelamin || !formData.tempat_lahir || !formData.tanggal_lahir || !formData.alamat_lengkap) {
        toast({ variant: "destructive", title: "Data Belum Lengkap", description: "Harap isi semua kolom wajib pada Data Diri." });
        return false;
      }
      if (formData.nik.length !== 16) {
        toast({ variant: "destructive", title: "NIK Tidak Valid", description: "Nomor Induk Kependudukan (NIK) harus berjumlah 16 digit." });
        return false;
      }
    } else if (currentStep === 2) {
      if (!formData.psb_gelombang_id || !formData.asal_sekolah || !formData.jenjang_pendidikan || !formData.riwayat_pondok) {
        toast({ variant: "destructive", title: "Data Belum Lengkap", description: "Harap isi semua kolom wajib pada form Pendidikan & Gelombang." });
        return false;
      }
    } else if (currentStep === 3 || currentStep === 4) {
      const hasOrtu = (formData.nama_ayah || formData.nama_ibu) && (formData.nomor_wa_ayah || formData.nomor_wa_ibu);
      const hasWali = formData.nama_wali && formData.nomor_wa_wali;
      if (currentStep === 4 && !hasOrtu && !hasWali) {
        toast({ variant: "destructive", title: "Validasi Gagal", description: "Minimal satu dari Data Orang Tua atau Wali harus diisi lengkap (beserta Nomor WA)." });
        return false;
      }
    }
    return true;
  };

  const handleNext = (e) => {
    e.preventDefault();
    if (validateStep()) nextStep();
  };

  const handleSubmitFinal = async (e) => {
    e.preventDefault();
    if (!validateStep()) return;
    
    const submissionData = { 
      ...formData, 
      status: formData.status || 'Sedang Diproses', 
      tipe_pendaftaran: isOffline ? 'Offline' : 'Online' 
    };
    
    try {
      if (typeof onSubmit === 'function') {
        await onSubmit(submissionData);
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Kesalahan Submit", description: error.message });
    }
  };

  const steps = ["Data Diri", "Pendidikan", "Orang Tua", "Wali", "Selesai"];

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-[#E2E8F0] overflow-hidden w-full max-w-4xl mx-auto">
      <div className="bg-[#0F172A] p-6 text-white">
        <h2 className="text-xl font-bold mb-6 text-center md:text-left">
          {initialData ? `Edit Pendaftaran: ${formData.nama_santri}` : `Formulir Pendaftaran ${isOffline ? 'Offline' : 'Online'}`}
        </h2>
        <div className="flex justify-between items-center gap-2 relative">
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-white/20 -translate-y-1/2 hidden md:block z-0"></div>
          {steps.map((label, index) => (
            <div key={index} className="relative z-10 flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm border-2 transition-colors ${currentStep > index + 1 ? 'bg-[#10B981] border-[#10B981] text-white' : currentStep === index + 1 ? 'bg-[#3B82F6] border-[#3B82F6] text-white' : 'bg-[#1E293B] border-white/20 text-white/50'}`}>
                {currentStep > index + 1 ? <CheckCircle2 className="w-5 h-5" /> : index + 1}
              </div>
              <span className={`text-[10px] mt-2 font-medium hidden md:block ${currentStep >= index + 1 ? 'text-white' : 'text-white/50'}`}>{label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="p-6 md:p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            <form onSubmit={isLastStep ? handleSubmitFinal : handleNext} className="space-y-6">
              
              {currentStep === 1 && (
                <div className="space-y-6">
                  <h3 className="text-lg font-bold text-slate-800 border-b pb-2">1. Data Diri Santri</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2"><Label>Nama Lengkap Santri <span className="text-red-500">*</span></Label><Input name="nama_santri" value={formData.nama_santri} onChange={handleChange} className="text-slate-900" required /></div>
                    <div className="space-y-2"><Label>NIK <span className="text-red-500">*</span></Label><Input name="nik" maxLength={16} value={formData.nik} onChange={handleChange} className="text-slate-900" required /></div>
                    <div className="space-y-2">
                      <Label>Jenis Kelamin <span className="text-red-500">*</span></Label>
                      <Select value={formData.jenis_kelamin} onValueChange={(v) => handleSelectChange('jenis_kelamin', v)} required>
                        <SelectTrigger className="text-slate-900"><SelectValue placeholder="Pilih" /></SelectTrigger>
                        <SelectContent><SelectItem value="Laki-laki">Laki-laki</SelectItem><SelectItem value="Perempuan">Perempuan</SelectItem></SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2"><Label>Tempat Lahir <span className="text-red-500">*</span></Label><Input name="tempat_lahir" value={formData.tempat_lahir} onChange={handleChange} className="text-slate-900" required /></div>
                    <DateInputIndonesian 
                      label="Tanggal Lahir" 
                      name="tanggal_lahir" 
                      value={formData.tanggal_lahir} 
                      onChange={handleChange} 
                      required 
                    />
                    <div className="space-y-2 md:col-span-2"><Label>Alamat Lengkap <span className="text-red-500">*</span></Label><Textarea name="alamat_lengkap" rows={3} value={formData.alamat_lengkap} onChange={handleChange} className="text-slate-900" required /></div>
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-6">
                  <h3 className="text-lg font-bold text-slate-800 border-b pb-2">2. Informasi Gelombang & Pendidikan</h3>
                  
                  <div className="space-y-2 mb-6">
                    <Label className="flex items-center gap-1">Pilih Gelombang Pendaftaran <span className="text-red-500">*</span></Label>
                    {loadingGelombang ? (
                       <div className="h-10 border rounded flex items-center px-3 text-slate-500 bg-slate-50"><Loader2 className="w-4 h-4 animate-spin mr-2"/> Memuat Gelombang...</div>
                    ) : (
                      <Select value={formData.psb_gelombang_id} onValueChange={(v) => handleSelectChange('psb_gelombang_id', v)} required>
                        <SelectTrigger className="text-slate-900 border-slate-300">
                          <SelectValue placeholder="Pilih Gelombang" />
                        </SelectTrigger>
                        <SelectContent>
                          {activeGelombangList.map(g => (
                            <SelectItem key={g.id} value={g.id}>{g.nama_gelombang}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2"><Label>Asal Sekolah <span className="text-red-500">*</span></Label><Input name="asal_sekolah" value={formData.asal_sekolah} onChange={handleChange} className="text-slate-900" required /></div>
                    <div className="space-y-2">
                      <Label>Jenjang Tujuan <span className="text-red-500">*</span></Label>
                      <Select value={formData.jenjang_pendidikan} onValueChange={(v) => handleSelectChange('jenjang_pendidikan', v)} required>
                        <SelectTrigger className="text-slate-900"><SelectValue placeholder="Pilih" /></SelectTrigger>
                        <SelectContent><SelectItem value="MTs (Madrasah Tsanawiyah)">MTs (Madrasah Tsanawiyah)</SelectItem><SelectItem value="Madrasah Aliyah">Madrasah Aliyah</SelectItem></SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Riwayat Mondok <span className="text-red-500">*</span></Label>
                      <Select value={formData.riwayat_pondok} onValueChange={(v) => handleSelectChange('riwayat_pondok', v)} required>
                        <SelectTrigger className="text-slate-900"><SelectValue placeholder="Pilih" /></SelectTrigger>
                        <SelectContent><SelectItem value="Belum pernah">Belum pernah</SelectItem><SelectItem value="Sudah pernah">Sudah pernah</SelectItem></SelectContent>
                      </Select>
                    </div>
                    {formData.riwayat_pondok === 'Sudah pernah' && (
                      <div className="space-y-2 md:col-span-2">
                        <Label>Nama & Alamat Pondok Sebelumnya</Label>
                        <Input name="nama_pondok" placeholder="Nama Pondok" value={formData.nama_pondok} onChange={handleChange} className="mb-2 text-slate-900" />
                        <Textarea name="alamat_pondok" placeholder="Alamat Pondok" value={formData.alamat_pondok} onChange={handleChange} className="text-slate-900" />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {currentStep === 3 && (
                <div className="space-y-6">
                  <h3 className="text-lg font-bold text-slate-800 border-b pb-2">3. Data Orang Tua Kandung</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2"><Label>Nama Ayah</Label><Input name="nama_ayah" value={formData.nama_ayah} onChange={handleChange} className="text-slate-900" /></div>
                    <div className="space-y-2"><Label>Pekerjaan Ayah</Label><Input name="pekerjaan_ayah" value={formData.pekerjaan_ayah} onChange={handleChange} className="text-slate-900" /></div>
                    <div className="space-y-2"><Label>Nomor WA Ayah</Label><Input name="nomor_wa_ayah" value={formData.nomor_wa_ayah} onChange={handleChange} className="text-slate-900" placeholder="08..." /></div>
                    <div className="space-y-2 border-l border-slate-100 pl-6"><Label>Nama Ibu</Label><Input name="nama_ibu" value={formData.nama_ibu} onChange={handleChange} className="text-slate-900" /></div>
                    <div className="space-y-2"><Label>Pekerjaan Ibu</Label><Input name="pekerjaan_ibu" value={formData.pekerjaan_ibu} onChange={handleChange} className="text-slate-900" /></div>
                    <div className="space-y-2"><Label>Nomor WA Ibu</Label><Input name="nomor_wa_ibu" value={formData.nomor_wa_ibu} onChange={handleChange} className="text-slate-900" placeholder="08..." /></div>
                  </div>
                </div>
              )}

              {currentStep === 4 && (
                <div className="space-y-6">
                  <h3 className="text-lg font-bold text-slate-800 border-b pb-2">4. Data Wali (Opsional)</h3>
                  <p className="text-xs text-slate-500 italic">Kosongkan jika diwakili oleh orang tua kandung.</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2"><Label>Nama Wali</Label><Input name="nama_wali" value={formData.nama_wali} onChange={handleChange} className="text-slate-900" /></div>
                    <div className="space-y-2"><Label>Pekerjaan Wali</Label><Input name="pekerjaan_wali" value={formData.pekerjaan_wali} onChange={handleChange} className="text-slate-900" /></div>
                    <div className="space-y-2 md:col-span-2"><Label>Nomor WA Wali</Label><Input name="nomor_wa_wali" value={formData.nomor_wa_wali} onChange={handleChange} className="text-slate-900" placeholder="08..." /></div>
                  </div>
                </div>
              )}

              {currentStep === 5 && (
                <div className="space-y-6">
                  <h3 className="text-lg font-bold text-slate-800 border-b pb-2">5. Konfirmasi & Catatan</h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Catatan Tambahan (Opsional)</Label>
                      <Textarea name="catatan" rows={4} value={formData.catatan} onChange={handleChange} className="text-slate-900" placeholder="Kebutuhan khusus, riwayat kesehatan, dll..." />
                    </div>
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                      <p className="text-sm text-blue-800">
                        Pastikan seluruh data yang diisi telah benar sebelum mengirim pendaftaran. Data yang telah masuk akan diverifikasi oleh tim panitia PSB.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-between items-center pt-6 border-t mt-8">
                <Button type="button" variant="outline" onClick={prevStep} disabled={isFirstStep} className="border-slate-300">
                  <ArrowLeft className="w-4 h-4 mr-2" /> Kembali
                </Button>
                
                {!isLastStep ? (
                  <Button type="submit" className="bg-[#3B82F6] hover:bg-blue-700 text-white font-bold px-8">
                    Lanjut <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                ) : (
                  <Button type="submit" disabled={isSubmitting} className="bg-[#10B981] hover:bg-emerald-700 text-white font-bold px-10">
                    {isSubmitting ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Menyimpan...</> : 'Simpan Pendaftaran'}
                  </Button>
                )}
              </div>
            </form>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

RegistrationFormMultiStep.propTypes = {
  onSubmit: PropTypes.func.isRequired,
  isSubmitting: PropTypes.bool,
  initialData: PropTypes.object,
  isOffline: PropTypes.bool
};

export default RegistrationFormMultiStep;