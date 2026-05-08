import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Save, Image as ImageIcon, LayoutTemplate, AlertCircle, CheckCircle2 } from 'lucide-react';

const AdminProfilPesantrenPage = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    judul: '',
    deskripsi: '',
    konten: '',
    foto_url: ''
  });
  
  const { toast } = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    console.log("Fetching profil pesantren data...");
    try {
      setLoading(true);
      // Fix: Use limit(1) instead of maybeSingle() to handle potential multiple rows
      const { data, error } = await supabase
        .from('profil_pesantren')
        .select('*')
        .limit(1);

      if (error) {
        console.error("Supabase fetch error:", error);
        throw error;
      }

      if (data && data.length > 0) {
        const profileData = data[0];
        console.log("Data fetched successfully:", profileData);
        setFormData({
          judul: profileData.judul || '',
          deskripsi: profileData.deskripsi || '',
          konten: profileData.konten || '',
          // Extract first image from array if exists, otherwise empty string
          foto_url: (profileData.images && Array.isArray(profileData.images) && profileData.images.length > 0) 
            ? profileData.images[0] 
            : ''
        });
      } else {
        console.log("No profile data found, starting fresh.");
      }
    } catch (error) {
      console.error('Error in fetchData:', error);
      toast({
        variant: 'destructive',
        title: 'Gagal Memuat Data',
        description: 'Terjadi kesalahan saat mengambil data profil.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    console.log("Starting image upload...", file.name);

    // Validation
    if (file.size > 5 * 1024 * 1024) {
      toast({
        variant: 'destructive',
        title: 'File terlalu besar',
        description: 'Maksimal ukuran file adalah 5MB'
      });
      return;
    }

    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      toast({
        variant: 'destructive',
        title: 'Format salah',
        description: 'Gunakan format JPG, PNG, atau WEBP'
      });
      return;
    }

    try {
      setUploading(true);
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}.${fileExt}`;
      const filePath = `profil-pesantren/${fileName}`;

      console.log("Uploading to path:", filePath);

      const { error: uploadError } = await supabase.storage
        .from('pesantren-images')
        .upload(filePath, file);

      if (uploadError) {
        console.error("Storage upload error:", uploadError);
        throw uploadError;
      }

      const { data: { publicUrl } } = supabase.storage
        .from('pesantren-images')
        .getPublicUrl(filePath);

      console.log("Upload success, public URL:", publicUrl);

      setFormData(prev => ({ ...prev, foto_url: publicUrl }));
      toast({ title: 'Sukses', description: 'Gambar berhasil diupload' });

    } catch (error) {
      console.error('Upload catch error:', error);
      toast({
        variant: 'destructive',
        title: 'Upload Gagal',
        description: error.message || 'Gagal mengupload gambar ke server.'
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    console.log("Attempting to save data:", formData);
    
    // Validation
    if (!formData.judul.trim()) {
      toast({ variant: 'destructive', title: 'Validasi Gagal', description: 'Judul wajib diisi' });
      return;
    }
    if (!formData.deskripsi.trim()) {
      toast({ variant: 'destructive', title: 'Validasi Gagal', description: 'Deskripsi wajib diisi' });
      return;
    }

    try {
      setSaving(true);
      
      // Fix: Use limit(1) to check for existence
      const { data: existingData } = await supabase
        .from('profil_pesantren')
        .select('id')
        .limit(1);
      
      const existing = existingData && existingData.length > 0 ? existingData[0] : null;
      
      const payload = {
        judul: formData.judul,
        deskripsi: formData.deskripsi,
        konten: formData.konten,
        images: formData.foto_url ? [formData.foto_url] : [], // Store as array
        updated_at: new Date().toISOString()
      };

      let error;
      if (existing?.id) {
        console.log("Updating existing profile ID:", existing.id);
        const { error: updateError } = await supabase
          .from('profil_pesantren')
          .update(payload)
          .eq('id', existing.id);
        error = updateError;
      } else {
        console.log("Inserting new profile data");
        const { error: insertError } = await supabase
          .from('profil_pesantren')
          .insert([payload]);
        error = insertError;
      }

      if (error) {
        console.error("Database save error:", error);
        throw error;
      }

      console.log("Save successful");
      toast({
        title: 'Berhasil Disimpan',
        description: 'Data profil pesantren telah diperbarui.',
        action: <CheckCircle2 className="w-5 h-5 text-green-500" />
      });
      
    } catch (error) {
      console.error('Save catch error:', error);
      toast({
        variant: 'destructive',
        title: 'Gagal Menyimpan',
        description: error.message || 'Terjadi kesalahan saat menyimpan ke database.'
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin w-8 h-8 text-blue-600" /></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      <div className="flex items-center gap-3 border-b pb-4">
        <div className="p-2 bg-blue-100 rounded-lg">
          <LayoutTemplate className="w-6 h-6 text-blue-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Edit Profil Pesantren</h1>
          <p className="text-sm text-gray-500">Kelola informasi utama halaman profil.</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 space-y-6">
        
        <div className="space-y-4">
          <Label className="text-base font-semibold">Foto Sampul (Hero Image)</Label>
          <div className="aspect-video w-full bg-gray-50 rounded-lg overflow-hidden relative border-2 border-dashed border-gray-300 hover:border-blue-500 transition-colors group">
            {formData.foto_url ? (
              <img 
                src={formData.foto_url} 
                alt="Hero Preview" 
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-gray-400">
                <ImageIcon className="w-12 h-12 mb-2" />
                <span>Belum ada gambar</span>
              </div>
            )}
            
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <label className="cursor-pointer bg-white text-gray-900 px-4 py-2 rounded-md font-medium hover:bg-gray-50 flex items-center gap-2 shadow-lg transform transition-transform hover:scale-105">
                {uploading ? <Loader2 className="animate-spin w-4 h-4" /> : <ImageIcon className="w-4 h-4" />}
                {uploading ? 'Mengupload...' : 'Ganti Gambar'}
                <input 
                  type="file" 
                  accept="image/jpeg,image/png,image/webp" 
                  className="hidden" 
                  onChange={handleImageUpload}
                  disabled={uploading}
                />
              </label>
            </div>
          </div>
          <p className="text-xs text-gray-500 flex items-center gap-1">
            <AlertCircle className="w-3 h-3" />
            Max 5MB. Format: JPG, PNG, WEBP.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="judul">Judul Profil <span className="text-red-500">*</span></Label>
          <Input 
            id="judul"
            value={formData.judul}
            onChange={(e) => setFormData(prev => ({ ...prev, judul: e.target.value }))}
            placeholder="Contoh: Sejarah dan Profil Pondok Pesantren"
            required
            className="text-lg font-medium"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="deskripsi">Deskripsi Singkat <span className="text-red-500">*</span></Label>
          <Textarea 
            id="deskripsi"
            value={formData.deskripsi}
            onChange={(e) => setFormData(prev => ({ ...prev, deskripsi: e.target.value }))}
            placeholder="Deskripsi singkat yang muncul di halaman utama..."
            rows={4}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="konten">Konten Lengkap (Opsional)</Label>
          <Textarea 
            id="konten"
            value={formData.konten}
            onChange={(e) => setFormData(prev => ({ ...prev, konten: e.target.value }))}
            placeholder="Isi konten lengkap profil. Mendukung format HTML sederhana."
            rows={8}
          />
        </div>

        <div className="pt-4 flex justify-end border-t gap-3">
          <Button 
            type="button" 
            variant="outline"
            onClick={() => window.location.reload()}
            className="min-w-[100px]"
          >
            Reset
          </Button>
          <Button 
            type="submit" 
            disabled={saving || uploading} 
            className="min-w-[150px] bg-blue-600 hover:bg-blue-700"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Menyimpan...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Simpan Profil
              </>
            )}
          </Button>
        </div>

      </form>
    </div>
  );
};

export default AdminProfilPesantrenPage;