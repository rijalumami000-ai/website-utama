import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { Save, Image as ImageIcon } from 'lucide-react';
import { getBrandingSettings, updateBrandingSettings } from '@/services/settingsService';
import { supabase } from '@/lib/customSupabaseClient';

const BrandingSettingsPage = () => {
  const [settingsId, setSettingsId] = useState(null);
  const [brandName, setBrandName] = useState('');
  const [brandLogo, setBrandLogo] = useState('');
  const [sharingTitle, setSharingTitle] = useState('');
  const [sharingDescription, setSharingDescription] = useState('');
  const [sharingImageUrl, setSharingImageUrl] = useState('');
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [isUploadingSharing, setIsUploadingSharing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const fetchSettings = async () => {
      const data = await getBrandingSettings();
      if (data) {
        setSettingsId(data.id);
        setBrandName(data.brand_name || '');
        setBrandLogo(data.brand_logo || '');
        
        if (data.sharing_metadata) {
          setSharingTitle(data.sharing_metadata.sharing_title || '');
          setSharingDescription(data.sharing_metadata.sharing_description || '');
          setSharingImageUrl(data.sharing_metadata.sharing_image_url || '');
        }
      }
    };
    fetchSettings();
  }, []);

  const handleFileUpload = async (file, setUrlState, setUploadingState) => {
    if (!file) return;

    try {
      setUploadingState(true);
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `branding/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('pesantren-images')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('pesantren-images')
        .getPublicUrl(filePath);

      setUrlState(data.publicUrl);
      toast({ title: 'Sukses', description: 'Gambar berhasil diunggah' });
    } catch (error) {
      toast({ title: 'Error', description: 'Gagal mengunggah gambar', variant: 'destructive' });
    } finally {
      setUploadingState(false);
    }
  };

  const handleLogoUpload = (e) => handleFileUpload(e.target.files[0], setBrandLogo, setIsUploadingLogo);
  const handleSharingImageUpload = (e) => handleFileUpload(e.target.files[0], setSharingImageUrl, setIsUploadingSharing);

  const handleSave = async () => {
    setIsSaving(true);
    
    const sharingMetadata = {
      sharing_title: sharingTitle,
      sharing_description: sharingDescription,
      sharing_image_url: sharingImageUrl
    };
    
    const result = await updateBrandingSettings(settingsId, brandName, brandLogo, sharingMetadata);
    
    if (result.success) {
      if (!settingsId && result.data) setSettingsId(result.data.id);
      toast({ title: 'Sukses', description: 'Pengaturan branding berhasil disimpan' });
    } else {
      toast({ title: 'Error', description: result.error, variant: 'destructive' });
    }
    setIsSaving(false);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Pengaturan Branding</h1>
          <p className="text-slate-500">Kelola nama brand, logo, dan metadata sosial</p>
        </div>
        <Button onClick={handleSave} disabled={isSaving} className="bg-blue-600 hover:bg-blue-700">
          <Save className="w-4 h-4 mr-2" />
          {isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Identitas Website</CardTitle>
          <CardDescription>Nama dan logo utama yang muncul di seluruh area website.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="brandName">Nama Brand</Label>
            <Input
              id="brandName"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="Contoh: Al-Hamid Cintamulya"
              className="max-w-md bg-white text-slate-900"
            />
          </div>

          <div className="space-y-2 pt-4">
            <Label>Logo Brand</Label>
            <div className="flex items-start gap-6">
              <div className="w-32 h-32 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center bg-slate-50 overflow-hidden shrink-0">
                {brandLogo ? (
                  <img src={brandLogo} alt="Logo" className="w-full h-full object-contain p-2" />
                ) : (
                  <ImageIcon className="w-8 h-8 text-slate-400" />
                )}
              </div>
              <div className="space-y-2">
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  disabled={isUploadingLogo}
                  className="max-w-xs bg-white text-slate-900"
                />
                <p className="text-sm text-slate-500">Format: JPG, PNG, WEBP. Maks 2MB.</p>
                {brandLogo && (
                  <Button variant="outline" size="sm" onClick={() => setBrandLogo('')} className="text-red-600 hover:text-red-700 hover:bg-red-50">
                    Hapus Logo
                  </Button>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Metadata Sosial (SEO & Sharing)</CardTitle>
          <CardDescription>Informasi yang akan tampil saat link website dibagikan di media sosial (WhatsApp, Facebook, Twitter).</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="sharingTitle">Judul Website (og:title)</Label>
            <Input
              id="sharingTitle"
              value={sharingTitle}
              onChange={(e) => setSharingTitle(e.target.value)}
              placeholder="Contoh: Pondok Pesantren Al-Hamid Cintamulya"
              className="bg-white text-slate-900"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="sharingDescription">Deskripsi Singkat (og:description)</Label>
            <Textarea
              id="sharingDescription"
              value={sharingDescription}
              onChange={(e) => setSharingDescription(e.target.value)}
              placeholder="Contoh: Pondok Pesantren Al-Hamid - Pendidikan Islam Berkualitas..."
              className="bg-white text-slate-900 min-h-[100px]"
            />
          </div>

          <div className="space-y-2 pt-2">
            <Label>Gambar Thumbnail Sharing (og:image)</Label>
            <div className="flex flex-col sm:flex-row items-start gap-6">
              <div className="w-full sm:w-64 aspect-video border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center bg-slate-50 overflow-hidden shrink-0">
                {sharingImageUrl ? (
                  <img src={sharingImageUrl} alt="Sharing Thumbnail" className="w-full h-full object-cover" />
                ) : (
                  <div className="flex flex-col items-center text-slate-400">
                    <ImageIcon className="w-8 h-8 mb-2" />
                    <span className="text-xs">Preview Gambar</span>
                  </div>
                )}
              </div>
              <div className="space-y-3 w-full">
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handleSharingImageUpload}
                  disabled={isUploadingSharing}
                  className="max-w-xs bg-white text-slate-900"
                />
                <p className="text-sm text-slate-500">
                  Rekomendasi rasio 16:9 (contoh: 1200x630px). Format: JPG, PNG, WEBP.
                </p>
                {sharingImageUrl && (
                  <Button variant="outline" size="sm" onClick={() => setSharingImageUrl('')} className="text-red-600 hover:text-red-700 hover:bg-red-50 mt-2">
                    Hapus Gambar
                  </Button>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default BrandingSettingsPage;