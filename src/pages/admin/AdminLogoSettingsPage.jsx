import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useImageUpload } from '@/hooks/useImageUpload';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Trash2, Image as ImageIcon, Settings } from 'lucide-react';

const AdminLogoSettingsPage = () => {
  const [logoUrl, setLogoUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const { uploadImage } = useImageUpload();
  const { toast } = useToast();

  useEffect(() => {
    fetchLogo();
  }, []);

  const fetchLogo = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('page_metadata')
        .select('logo_url')
        .eq('page_name', 'home')
        .maybeSingle();

      if (error) throw error;
      
      if (data) {
        setLogoUrl(data.logo_url);
      } else {
        // Create initial record if it doesn't exist
        await supabase.from('page_metadata').insert({ page_name: 'home' });
      }
    } catch (error) {
      console.error('Error fetching logo:', error);
      toast({
        variant: 'destructive',
        title: 'Gagal mengambil data',
        description: 'Terjadi kesalahan saat mengambil logo saat ini.'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogoUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast({ variant: 'destructive', title: 'File terlalu besar', description: 'Ukuran file maksimal 2MB' });
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      toast({ variant: 'destructive', title: 'Format tidak didukung', description: 'Harap upload file JPG, PNG, atau WebP' });
      return;
    }

    try {
      setIsProcessing(true);
      
      const publicUrl = await uploadImage(file, 'pesantren-images');
      if (!publicUrl) throw new Error("Gagal mengupload gambar ke storage");

      const { error } = await supabase
        .from('page_metadata')
        .update({ logo_url: publicUrl })
        .eq('page_name', 'home');

      if (error) throw error;

      setLogoUrl(publicUrl);
      toast({ title: 'Berhasil', description: 'Logo berhasil diperbarui' });
    } catch (error) {
      console.error('Upload process failed:', error);
      toast({ variant: 'destructive', title: 'Gagal', description: error.message || 'Terjadi kesalahan saat memproses logo' });
    } finally {
      setIsProcessing(false);
      event.target.value = null;
    }
  };

  const handleDeleteLogo = async () => {
    if (!confirm('Apakah Anda yakin ingin menghapus logo ini?')) return;

    try {
      setIsProcessing(true);

      const { error } = await supabase
        .from('page_metadata')
        .update({ logo_url: null })
        .eq('page_name', 'home');

      if (error) throw error;

      setLogoUrl(null);
      toast({ title: 'Berhasil', description: 'Logo berhasil dihapus' });
    } catch (error) {
      console.error('Delete failed:', error);
      toast({ variant: 'destructive', title: 'Gagal', description: 'Terjadi kesalahan saat menghapus logo' });
    } finally {
      setIsProcessing(false);
    }
  };

  if (isLoading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="animate-spin text-blue-600 w-8 h-8" /></div>;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8 font-poppins">
      <div className="flex items-center gap-3 border-b pb-6">
        <div className="p-3 bg-blue-100 rounded-xl">
          <Settings className="w-8 h-8 text-blue-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pengaturan Logo Pondok</h1>
          <p className="text-gray-500 text-sm">Atur logo yang ditampilkan di header website utama.</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <div className="mb-8 flex flex-col items-center">
          <Label className="mb-4 text-lg font-medium text-gray-700">Preview Logo Saat Ini</Label>
          <div className="w-40 h-40 rounded-xl border-4 border-gray-100 bg-gray-50 flex items-center justify-center overflow-hidden shadow-inner mb-4 relative group">
            {logoUrl ? (
              <img src={logoUrl} alt="Current Logo" className="w-full h-full object-contain p-2" />
            ) : (
              <div className="flex flex-col items-center text-gray-400">
                <ImageIcon className="w-12 h-12 mb-2" />
                <span className="text-sm">No Logo</span>
              </div>
            )}
          </div>
          {logoUrl && (
             <Button variant="destructive" size="sm" onClick={handleDeleteLogo} disabled={isProcessing} className="flex items-center gap-2">
                <Trash2 className="w-4 h-4" /> Hapus Logo
             </Button>
          )}
        </div>

        <div className="space-y-4 max-w-md mx-auto">
          <div className="space-y-2">
            <Label htmlFor="logo-upload">Upload Logo Baru</Label>
            <div className="relative">
              <Input
                id="logo-upload"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleLogoUpload}
                disabled={isProcessing}
                className="cursor-pointer pr-10"
              />
              {isProcessing && (
                <div className="absolute right-3 top-2.5">
                  <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                </div>
              )}
            </div>
            <p className="text-xs text-gray-500">
              Format: JPG, PNG, WebP. Maksimal 2MB. Disarankan rasio 1:1 transparan.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogoSettingsPage;