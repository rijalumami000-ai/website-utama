import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, MessageCircle, MapPin } from 'lucide-react';

const AdminKontakSosialPage = () => {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data, error } = await supabase.from('kontak_sosial').select('*');
        if (error) throw error;
        if (data && data.length > 0) setData(data[0]);
      } catch (err) {
        console.error('Error fetching kontak:', err);
        toast({ variant: 'destructive', description: 'Gagal memuat data kontak' });
      }
    };
    fetch();
  }, [toast]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Validate WhatsApp (simple check)
      if (data.whatsapp && !/^\d+$/.test(data.whatsapp)) {
          throw new Error('Nomor WhatsApp harus berupa angka saja (contoh: 628123456789)');
      }

      const { error } = await supabase.from('kontak_sosial').upsert(data).select();
      if (error) throw error;
      toast({ title: 'Berhasil disimpan' });
    } catch (error) {
      toast({ variant: 'destructive', description: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow">
      <h1 className="text-2xl font-bold mb-6">Edit Kontak & Sosial Media</h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        
        <div className="space-y-4 border-b pb-6">
            <h3 className="font-semibold text-gray-700 flex items-center gap-2">
                <MessageCircle className="w-5 h-5" /> Kontak Utama
            </h3>
            
            <div>
                <label className="block text-sm font-medium mb-1">Nomor WhatsApp</label>
                <Input 
                    placeholder="Contoh: 628123456789 (Gunakan kode negara)" 
                    value={data.whatsapp || ''} 
                    onChange={e => setData({...data, whatsapp: e.target.value})} 
                />
                <p className="text-xs text-gray-500 mt-1">Hanya angka, tanpa spasi atau simbol (+)</p>
            </div>

            <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <Input placeholder="Email Resmi" value={data.email || ''} onChange={e => setData({...data, email: e.target.value})} />
            </div>

            <div>
                <label className="block text-sm font-medium mb-1">Alamat Lengkap</label>
                <Textarea placeholder="Alamat Pesantren" value={data.alamat || ''} onChange={e => setData({...data, alamat: e.target.value})} />
            </div>
            
            <div>
                <label className="block text-sm font-medium mb-1">Link Google Maps</label>
                <div className="relative">
                    <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <Input 
                        placeholder="https://maps.google.com/..." 
                        className="pl-9"
                        value={data.google_maps_link || ''} 
                        onChange={e => setData({...data, google_maps_link: e.target.value})} 
                    />
                </div>
            </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-semibold text-gray-700">Link Sosial Media</h3>
          <div className="space-y-3">
            <Input placeholder="Facebook URL" value={data.facebook || ''} onChange={e => setData({...data, facebook: e.target.value})} />
            <Input placeholder="Instagram URL" value={data.instagram || ''} onChange={e => setData({...data, instagram: e.target.value})} />
            <Input placeholder="TikTok URL" value={data.tiktok || ''} onChange={e => setData({...data, tiktok: e.target.value})} />
            <Input placeholder="YouTube URL" value={data.youtube || ''} onChange={e => setData({...data, youtube: e.target.value})} />
          </div>
        </div>
        
        <Button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700">
            {loading && <Loader2 className="mr-2 animate-spin" />} Simpan Perubahan
        </Button>
      </form>
    </div>
  );
};

export default AdminKontakSosialPage;