import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { Input } from '@/components/ui/input';

const AdminVisiMisiPage = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({ visi: '', misi: [''] });
  const { toast } = useToast();

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data, error } = await supabase.from('visi_misi').select('*');
        if (error) throw error;
        if (data && data.length > 0) {
          setData({ ...data[0], misi: Array.isArray(data[0].misi) ? data[0].misi : [] });
        }
      } catch (err) {
        console.error('Error fetching visi misi:', err);
        toast({ variant: 'destructive', description: 'Gagal memuat data visi misi' });
      }
    };
    fetch();
  }, [toast]);

  const handleMisiChange = (idx, val) => {
    const newMisi = [...data.misi];
    newMisi[idx] = val;
    setData({ ...data, misi: newMisi });
  };

  const addMisi = () => setData({ ...data, misi: [...data.misi, ''] });
  const removeMisi = (idx) => setData({ ...data, misi: data.misi.filter((_, i) => i !== idx) });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase.from('visi_misi').upsert(data).select();
      if (error) throw error;
      toast({ title: 'Berhasil', description: 'Visi Misi berhasil disimpan' });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Gagal', description: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white p-8 rounded-xl shadow">
      <h1 className="text-2xl font-bold mb-6">Edit Visi & Misi</h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium mb-2">Visi</label>
          <Textarea value={data.visi} onChange={e => setData({...data, visi: e.target.value})} rows={4} required />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-2">Misi</label>
          {data.misi.map((m, idx) => (
            <div key={idx} className="flex gap-2 mb-2">
              <Input value={m} onChange={e => handleMisiChange(idx, e.target.value)} />
              <Button type="button" variant="destructive" size="icon" onClick={() => removeMisi(idx)}><Trash2 className="w-4 h-4" /></Button>
            </div>
          ))}
          <Button type="button" variant="outline" onClick={addMisi} className="mt-2"><Plus className="w-4 h-4 mr-2" /> Tambah Misi</Button>
        </div>

        <Button type="submit" disabled={loading} className="w-full bg-blue-600">
          {loading && <Loader2 className="animate-spin mr-2" />} Simpan
        </Button>
      </form>
    </div>
  );
};

export default AdminVisiMisiPage;