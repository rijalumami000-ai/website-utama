import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Save, Image as ImageIcon } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';

const PSBHomeSettingsPage = () => {
  const [settings, setSettings] = useState({
    hero_title: '',
    hero_subtitle: '',
    hero_cta_text: '',
    hero_background: ''
  });
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('psb_settings')
        .select('*')
        .in('setting_key', ['hero_title', 'hero_subtitle', 'hero_cta_text', 'hero_background']);

      if (error) throw error;

      if (data && data.length > 0) {
        const newSettings = { ...settings };
        data.forEach(item => {
          if (item.setting_value) {
            newSettings[item.setting_key] = typeof item.setting_value === 'string' 
              ? item.setting_value.replace(/^"|"$/g, '')
              : item.setting_value;
          }
        });
        setSettings(newSettings);
      }
    } catch (error) {
      console.error('Error fetching PSB settings:', error);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setIsUploading(true);
      const fileExt = file.name.split('.').pop();
      const fileName = `psb_hero_${Math.random()}.${fileExt}`;
      const filePath = `psb/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('pesantren-images')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('pesantren-images')
        .getPublicUrl(filePath);

      setSettings(prev => ({ ...prev, hero_background: data.publicUrl }));
      toast({ title: 'Sukses', description: 'Background berhasil diunggah' });
    } catch (error) {
      toast({ title: 'Error', description: 'Gagal mengunggah background', variant: 'destructive' });
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const updates = Object.keys(settings).map(key => ({
        setting_key: key,
        setting_value: JSON.stringify(settings[key])
      }));

      for (const update of updates) {
        const { data: existing } = await supabase.from('psb_settings').select('id').eq('setting_key', update.setting_key).maybeSingle();
        
        if (existing) {
          await supabase.from('psb_settings').update({ setting_value: update.setting_value, updated_at: new Date() }).eq('id', existing.id);
        } else {
          await supabase.from('psb_settings').insert([update]);
        }
      }

      toast({ title: 'Sukses', description: 'Pengaturan halaman Home PSB berhasil disimpan' });
    } catch (error) {
      toast({ title: 'Error', description: 'Gagal menyimpan pengaturan', variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Pengaturan Home PSB</h1>
          <p className="text-slate-500">Kelola tampilan halaman beranda PSB</p>
        </div>
        <Button onClick={handleSave} disabled={isSaving} className="bg-blue-600 hover:bg-blue-700">
          <Save className="w-4 h-4 mr-2" />
          {isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Konten Hero Section</CardTitle>
          <CardDescription>Atur teks dan gambar yang muncul di bagian paling atas halaman PSB.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="heroTitle">Judul Utama</Label>
            <Input
              id="heroTitle"
              value={settings.hero_title}
              onChange={(e) => setSettings(prev => ({ ...prev, hero_title: e.target.value }))}
              placeholder="Contoh: Pendaftaran Santri Baru (PSB)"
              className="bg-white text-slate-900"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="heroSubtitle">Sub-judul / Deskripsi Singkat</Label>
            <Textarea
              id="heroSubtitle"
              value={settings.hero_subtitle}
              onChange={(e) => setSettings(prev => ({ ...prev, hero_subtitle: e.target.value }))}
              placeholder="Contoh: Selamat datang di portal pendaftaran..."
              className="bg-white text-slate-900 h-24"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="heroCtaText">Teks Tombol CTA</Label>
            <Input
              id="heroCtaText"
              value={settings.hero_cta_text}
              onChange={(e) => setSettings(prev => ({ ...prev, hero_cta_text: e.target.value }))}
              placeholder="Contoh: Mulai Pendaftaran"
              className="max-w-md bg-white text-slate-900"
            />
          </div>

          <div className="space-y-2 pt-2">
            <Label>Gambar Background</Label>
            <div className="flex items-start gap-6">
              <div className="w-48 h-32 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center bg-slate-50 overflow-hidden relative">
                {settings.hero_background ? (
                  <img src={settings.hero_background} alt="Background" className="w-full h-full object-cover" />
                ) : (
                  <div className="flex flex-col items-center text-slate-400">
                    <ImageIcon className="w-8 h-8 mb-2" />
                    <span className="text-xs">Tidak ada gambar</span>
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={isUploading}
                  className="max-w-xs bg-white text-slate-900"
                />
                <p className="text-sm text-slate-500">Disarankan rasio landscape (16:9). Maks 2MB.</p>
                {settings.hero_background && (
                  <Button variant="outline" size="sm" onClick={() => setSettings(prev => ({ ...prev, hero_background: '' }))} className="text-red-600 hover:text-red-700 hover:bg-red-50">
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

export default PSBHomeSettingsPage;