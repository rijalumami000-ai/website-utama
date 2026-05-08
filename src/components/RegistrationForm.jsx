import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

const RegistrationForm = ({ onSubmit, isSubmitting }) => {
  const { toast } = useToast();
  const [activeGelombang, setActiveGelombang] = useState(null);
  const [loadingGelombang, setLoadingGelombang] = useState(true);

  const [formData, setFormData] = useState({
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
    nama_ibu: '',
    nomor_wa_ayah: '',
    nomor_wa_ibu: '',
    nama_wali: '',
    nomor_wa_wali: ''
  });

  useEffect(() => {
    const fetchGelombang = async () => {
      setLoadingGelombang(true);
      try {
        const { data, error } = await supabase
          .from('gelombang')
          .select('id, nama_gelombang')
          .eq('status', 'Aktif')
          .limit(1)
          .maybeSingle();

        if (error) throw error;
        if (data) {
          setActiveGelombang(data);
        } else {
          toast({
            variant: "destructive",
            title: "Pendaftaran Ditutup",
            description: "Saat ini tidak ada gelombang pendaftaran yang aktif.",
          });
        }
      } catch (err) {
        console.error("Error fetching gelombang:", err);
      } finally {
        setLoadingGelombang(false);
      }
    };

    fetchGelombang();
  }, [toast]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!activeGelombang) {
      toast({
        variant: "destructive",
        title: "Gagal",
        description: "Tidak dapat mendaftar karena tidak ada gelombang aktif.",
      });
      return;
    }

    if (!formData.nomor_wa_ayah && !formData.nomor_wa_ibu) {
      toast({
        variant: "destructive",
        title: "Validasi Gagal",
        description: "Minimal satu nomor WA (Ayah atau Ibu) harus diisi untuk keperluan komunikasi.",
      });
      return;
    }

    const submissionData = {
      ...formData,
      gelombang_id: activeGelombang.id,
      status: 'Sedang Diproses',
      tipe_pendaftaran: 'Online'
    };

    onSubmit(submissionData);
  };

  if (loadingGelombang) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-[#3B82F6]" />
      </div>
    );
  }

  if (!activeGelombang) {
    return (
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-[#E2E8F0] text-center">
        <h3 className="text-xl font-bold text-[#0F172A] mb-2">Pendaftaran Ditutup</h3>
        <p className="text-[#64748B]">Mohon maaf, saat ini belum ada gelombang pendaftaran yang dibuka. Silakan kembali lagi nanti.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Data Santri */}
      <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-[#E2E8F0]">
        <h3 className="text-xl font-bold text-[#0F172A] mb-6 border-b border-[#E2E8F0] pb-4">A. Data Calon Santri</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="nama_santri">Nama Lengkap Santri <span className="text-red-500">*</span></Label>
            <Input id="nama_santri" name="nama_santri" value={formData.nama_santri} onChange={handleChange} required placeholder="Sesuai Akte Kelahiran / KK" />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="nik">NIK (Nomor Induk Kependudukan) <span className="text-red-500">*</span></Label>
            <Input id="nik" name="nik" value={formData.nik} onChange={handleChange} required placeholder="16 digit NIK" maxLength={16} minLength={16} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="jenis_kelamin">Jenis Kelamin <span className="text-red-500">*</span></Label>
            <Select value={formData.jenis_kelamin} onValueChange={(val) => handleSelectChange('jenis_kelamin', val)} required>
              <SelectTrigger>
                <SelectValue placeholder="Pilih Jenis Kelamin" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Laki-laki">Laki-laki</SelectItem>
                <SelectItem value="Perempuan">Perempuan</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="tempat_lahir">Tempat Lahir <span className="text-red-500">*</span></Label>
            <Input id="tempat_lahir" name="tempat_lahir" value={formData.tempat_lahir} onChange={handleChange} required placeholder="Contoh: Lampung Selatan" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="tanggal_lahir">Tanggal Lahir <span className="text-red-500">*</span></Label>
            <Input id="tanggal_lahir" name="tanggal_lahir" type="date" value={formData.tanggal_lahir} onChange={handleChange} required />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="alamat_lengkap">Alamat Lengkap <span className="text-red-500">*</span></Label>
            <Textarea id="alamat_lengkap" name="alamat_lengkap" value={formData.alamat_lengkap} onChange={handleChange} required placeholder="Nama Jalan, RT/RW, Desa, Kecamatan, Kabupaten/Kota, Provinsi" rows={3} />
          </div>
        </div>
      </div>

      {/* Pendidikan & Pesantren */}
      <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-[#E2E8F0]">
        <h3 className="text-xl font-bold text-[#0F172A] mb-6 border-b border-[#E2E8F0] pb-4">B. Data Pendidikan</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="asal_sekolah">Asal Sekolah <span className="text-red-500">*</span></Label>
            <Input id="asal_sekolah" name="asal_sekolah" value={formData.asal_sekolah} onChange={handleChange} required placeholder="Nama SD/MI/SMP/MTs asal" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="jenjang_pendidikan">Jenjang Pendidikan yang Dituju <span className="text-red-500">*</span></Label>
            <Select value={formData.jenjang_pendidikan} onValueChange={(val) => handleSelectChange('jenjang_pendidikan', val)} required>
              <SelectTrigger>
                <SelectValue placeholder="Pilih Jenjang" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="MTs (Madrasah Tsanawiyah)">MTs (Madrasah Tsanawiyah)</SelectItem>
                <SelectItem value="Madrasah Aliyah">Madrasah Aliyah</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="riwayat_pondok">Riwayat Mondok Sebelumnya <span className="text-red-500">*</span></Label>
            <Select value={formData.riwayat_pondok} onValueChange={(val) => handleSelectChange('riwayat_pondok', val)} required>
              <SelectTrigger>
                <SelectValue placeholder="Pilih Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Belum pernah">Belum pernah</SelectItem>
                <SelectItem value="Sudah pernah">Sudah pernah</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {formData.riwayat_pondok === 'Sudah pernah' && (
            <>
              <div className="space-y-2">
                <Label htmlFor="nama_pondok">Nama Pondok Sebelumnya</Label>
                <Input id="nama_pondok" name="nama_pondok" value={formData.nama_pondok} onChange={handleChange} placeholder="Nama pesantren" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="alamat_pondok">Alamat Pondok Sebelumnya</Label>
                <Textarea id="alamat_pondok" name="alamat_pondok" value={formData.alamat_pondok} onChange={handleChange} placeholder="Alamat pesantren" rows={2} />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Data Orang Tua */}
      <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-[#E2E8F0]">
        <h3 className="text-xl font-bold text-[#0F172A] mb-2">C. Data Orang Tua / Wali</h3>
        <p className="text-sm text-[#EF4444] mb-6 pb-4 border-b border-[#E2E8F0] font-medium">* Minimal satu nomor WA (Ayah atau Ibu) harus diisi</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="nama_ayah">Nama Ayah Kandung <span className="text-red-500">*</span></Label>
            <Input id="nama_ayah" name="nama_ayah" value={formData.nama_ayah} onChange={handleChange} required placeholder="Sesuai KK" />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="nomor_wa_ayah">Nomor WA Ayah <span className="text-[#64748B] font-normal">(Opsional jika WA Ibu diisi)</span></Label>
            <Input id="nomor_wa_ayah" name="nomor_wa_ayah" value={formData.nomor_wa_ayah} onChange={handleChange} placeholder="Contoh: 081234567890" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="nama_ibu">Nama Ibu Kandung <span className="text-red-500">*</span></Label>
            <Input id="nama_ibu" name="nama_ibu" value={formData.nama_ibu} onChange={handleChange} required placeholder="Sesuai KK" />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="nomor_wa_ibu">Nomor WA Ibu <span className="text-[#64748B] font-normal">(Opsional jika WA Ayah diisi)</span></Label>
            <Input id="nomor_wa_ibu" name="nomor_wa_ibu" value={formData.nomor_wa_ibu} onChange={handleChange} placeholder="Contoh: 081234567890" />
          </div>

          <div className="md:col-span-2 pt-4 border-t border-[#E2E8F0]">
            <p className="text-sm text-[#64748B] mb-4 font-medium italic">Isi data wali di bawah ini hanya jika santri tidak tinggal bersama orang tua kandung.</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="nama_wali">Nama Wali (Jika Ada)</Label>
            <Input id="nama_wali" name="nama_wali" value={formData.nama_wali} onChange={handleChange} placeholder="Nama lengkap wali" />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="nomor_wa_wali">Nomor WA Wali</Label>
            <Input id="nomor_wa_wali" name="nomor_wa_wali" value={formData.nomor_wa_wali} onChange={handleChange} placeholder="Contoh: 081234567890" />
          </div>
        </div>
      </div>

      <div className="bg-[#F8FAFC] p-6 rounded-2xl border border-[#E2E8F0] mb-8">
        <Label className="flex items-start gap-3 cursor-pointer">
          <input type="checkbox" required className="mt-1 w-5 h-5 rounded border-gray-300 text-[#3B82F6] focus:ring-[#3B82F6]" />
          <span className="text-sm text-[#475569] leading-relaxed">
            Dengan ini saya menyatakan bahwa data yang saya isikan adalah benar dan valid sesuai dengan dokumen resmi. Saya bersedia menerima sanksi apabila di kemudian hari ditemukan ketidaksesuaian data.
          </span>
        </Label>
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full bg-[#3B82F6] hover:bg-[#1E40AF] text-white font-bold h-14 text-lg rounded-xl shadow-lg transition-all active:scale-[0.98]">
        {isSubmitting ? (
          <>
            <Loader2 className="w-6 h-6 mr-2 animate-spin" />
            Memproses Pendaftaran...
          </>
        ) : (
          'Kirim Formulir Pendaftaran'
        )}
      </Button>
    </form>
  );
};

export default RegistrationForm;