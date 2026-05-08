import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Link as LinkIcon, Save } from 'lucide-react';

const AdminPSBPage = () => {
  const [link, setLink] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const fetch = async () => {
      const { data, error } = await supabase.from('tombol_psb').select('*').limit(1).single();
      if (data) setLink(data.link_psb);
      setLoading(false);
    };
    fetch();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      // Upsert logic: if exists update, else insert (though our table likely has 1 row)
      // Since we don't know the ID, we can delete all and insert one, or use a known ID if we had one.
      // Better strategy: Select first, if exists update, else insert.
      
      const { data: existing } = await supabase.from('tombol_psb').select('id').limit(1).single();
      
      if (existing) {
        const { error } = await supabase.from('tombol_psb').update({ link_psb: link }).eq('id', existing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('tombol_psb').insert({ link_psb: link });
        if (error) throw error;
      }
      
      toast({ title: 'Link PSB berhasil disimpan' });
    } catch (err) {
      toast({ variant: 'destructive', description: err.message });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Pengaturan PSB (Pendaftaran Santri Baru)</h1>
      
      <div className="bg-white p-6 rounded-lg shadow border">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Link Pendaftaran (Google Form / Website Lain)</label>
            <div className="relative">
              <LinkIcon className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input 
                value={link} 
                onChange={(e) => setLink(e.target.value)} 
                placeholder="https://forms.google.com/..." 
                className="pl-9"
              />
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Link ini akan digunakan pada tombol "Daftar Sekarang" di halaman utama website.
            </p>
          </div>
          
          <Button type="submit" disabled={saving} className="w-full">
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Simpan Link
          </Button>
        </form>
      </div>
    </div>
  );
};

export default AdminPSBPage;