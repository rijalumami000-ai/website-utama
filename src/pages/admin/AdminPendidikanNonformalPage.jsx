import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useImageUpload } from '@/hooks/useImageUpload';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Save, BookOpen } from 'lucide-react';

const SatuanForm = ({ title, namaSatuan, initialData, onSave }) => {
  const [formData, setFormData] = useState({
    logo_url: '',
    foto_url: '',
    judul: '',
    deskripsi: '',
    website_url: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { uploadImage, uploading } = useImageUpload();

  useEffect(() => {
    if (initialData) {
      setFormData({
        logo_url: initialData.logo_url || '',
        foto_url: initialData.foto_url || '',
        judul: initialData.judul || '',
        deskripsi: initialData.deskripsi || '',
        website_url: initialData.website_url || ''
      });
    }
  }, [initialData]);

  const handleUpload = async (e, field) => {
    const file = e.target.files[0];
    if (file) {
      const url = await uploadImage(file, 'pendidikan');
      if (url) {
        setFormData(prev => ({ ...prev, [field]: url }));
      }
    }
  };

  const validateUrl = (url) => {
    if (!url) return true; // Optional field
    try {
      new URL(url.startsWith('http') ? url : `https://${url}`);
      return true;
    } catch (_) {
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.website_url && !validateUrl(formData.website_url)) {
      setError('URL website tidak valid. Harap masukkan format URL yang benar (misal: https://example.com)');
      return;
    }

    setLoading(true);
    await onSave(namaSatuan, formData);
    setLoading(false);
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-8">
      <div className="flex items-center gap-3 mb-6 border-b pb-4">
        <BookOpen className="w-6 h-6 text-emerald-600" />
        <h2 className="text-xl font-bold text-gray-800">{title}</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label>Logo Satuan</Label>
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 bg-gray-100 rounded-lg border flex items-center justify-center overflow-hidden">
                {formData.logo_url ? (
                  <img src={formData.logo_url} alt="Logo" className="w-full h-full object-contain" />
                ) : <span className="text-xs text-gray-400">No Logo</span>}
              </div>
              <label className="cursor-pointer bg-emerald-50 text-emerald-600 px-4 py-2 rounded-md text-sm font-medium hover:bg-emerald-100 transition-colors">
                {uploading ? 'Uploading...' : 'Upload Logo'}
                <input type="file" className="hidden" accept="image/*" onChange={(e) => handleUpload(e, 'logo_url')} disabled={uploading} />
              </label>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Foto Hero/Deskripsi</Label>
            <div className="flex items-center gap-4">
              <div className="w-24 h-16 bg-gray-100 rounded-lg border flex items-center justify-center overflow-hidden">
                {formData.foto_url ? (
                  <img src={formData.foto_url} alt="Foto" className="w-full h-full object-cover" />
                ) : <span className="text-xs text-gray-400">No Foto</span>}
              </div>
              <label className="cursor-pointer bg-emerald-50 text-emerald-600 px-4 py-2 rounded-md text-sm font-medium hover:bg-emerald-100 transition-colors">
                {uploading ? 'Uploading...' : 'Upload Foto'}
                <input type="file" className="hidden" accept="image/*" onChange={(e) => handleUpload(e, 'foto_url')} disabled={uploading} />
              </label>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Judul Halaman</Label>
          <Input 
            value={formData.judul} 
            onChange={e => setFormData({...formData, judul: e.target.value})} 
            placeholder={`Judul untuk ${title}`}
          />
        </div>

        <div className="space-y-2">
          <Label>Website URL (Opsional)</Label>
          <Input 
            type="url"
            value={formData.website_url} 
            onChange={e => {
              setFormData({...formData, website_url: e.target.value});
              setError('');
            }} 
            placeholder="https://example.com"
            className={`w-full px-3 py-2 border rounded-md focus:ring-emerald-500 focus:border-emerald-500 ${error ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-200'}`}
          />
          {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
        </div>

        <div className="space-y-2">
          <Label>Deskripsi Lengkap</Label>
          <Textarea 
            value={formData.deskripsi} 
            onChange={e => setFormData({...formData, deskripsi: e.target.value})} 
            placeholder="Deskripsi kegiatan pendidikan..."
            rows={5}
          />
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="outline" onClick={() => {
            setFormData({logo_url:'', foto_url:'', judul:'', deskripsi:'', website_url:''});
            setError('');
          }}>
            Reset
          </Button>
          <Button type="submit" disabled={loading || uploading} className="bg-emerald-600 hover:bg-emerald-700">
            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
            Simpan Perubahan
          </Button>
        </div>
      </form>
    </div>
  );
};

const AdminPendidikanNonformalPage = () => {
  const [diniyahData, setDiniyahData] = useState(null);
  const [murottalData, setMurottalData] = useState(null);
  const { toast } = useToast();

  const fetchData = async () => {
    const { data } = await supabase.from('pendidikan_nonformal').select('*');
    if (data) {
      setDiniyahData(data.find(d => d.nama_satuan === 'Madrasah Diniyah'));
      setMurottalData(data.find(d => d.nama_satuan === 'Pendidikan Murottal Qur\'an'));
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSave = async (namaSatuan, formData) => {
    try {
      const { error } = await supabase
        .from('pendidikan_nonformal')
        .upsert({
          nama_satuan: namaSatuan,
          ...formData,
          updated_at: new Date().toISOString()
        }, { onConflict: 'nama_satuan' });

      if (error) throw error;
      
      toast({ title: 'Berhasil', description: `Data ${namaSatuan} berhasil disimpan.` });
      fetchData();
    } catch (err) {
      console.error(err);
      toast({ variant: 'destructive', title: 'Gagal', description: err.message });
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-8">Manajemen Pendidikan Non-Formal</h1>
      <SatuanForm 
        title="Madrasah Diniyah" 
        namaSatuan="Madrasah Diniyah" 
        initialData={diniyahData} 
        onSave={handleSave} 
      />
      <SatuanForm 
        title="Pendidikan Murottal Qur'an" 
        namaSatuan="Pendidikan Murottal Qur'an" 
        initialData={murottalData} 
        onSave={handleSave} 
      />
    </div>
  );
};

export default AdminPendidikanNonformalPage;