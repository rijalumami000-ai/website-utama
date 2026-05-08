import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Plus, Pencil, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';

const AdminPengasuhPage = () => {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({ nama: '', bio: '', foto: '', tanggal_mulai: '', kontak: '' });
  const { toast } = useToast();

  const fetch = async () => {
    const { data } = await supabase.from('pengasuh').select('*').order('created_at');
    setItems(data || []);
  };

  useEffect(() => { fetch(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await supabase.from('pengasuh').update(formData).eq('id', editing.id);
      } else {
        await supabase.from('pengasuh').insert(formData);
      }
      setOpen(false);
      fetch();
      toast({ title: 'Berhasil' });
    } catch (err) {
      toast({ variant: 'destructive', description: err.message });
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Hapus data ini?')) {
      await supabase.from('pengasuh').delete().eq('id', id);
      fetch();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Manajemen Pengasuh</h1>
        <Button onClick={() => { setEditing(null); setFormData({}); setOpen(true); }}><Plus className="mr-2 h-4 w-4" /> Tambah</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map(item => (
          <div key={item.id} className="bg-white p-4 rounded-lg shadow border flex flex-col">
            <h3 className="font-bold">{item.nama}</h3>
            <p className="text-sm text-gray-500 mb-4">{item.bio?.substring(0, 50)}...</p>
            <div className="mt-auto flex justify-end gap-2">
              <Button size="sm" variant="outline" onClick={() => { setEditing(item); setFormData(item); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
              <Button size="sm" variant="destructive" onClick={() => handleDelete(item.id)}><Trash2 className="h-4 w-4" /></Button>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input placeholder="Nama" value={formData.nama || ''} onChange={e => setFormData({...formData, nama: e.target.value})} required />
            <Textarea placeholder="Bio" value={formData.bio || ''} onChange={e => setFormData({...formData, bio: e.target.value})} required />
            <Input placeholder="URL Foto" value={formData.foto || ''} onChange={e => setFormData({...formData, foto: e.target.value})} />
            <Input type="date" value={formData.tanggal_mulai || ''} onChange={e => setFormData({...formData, tanggal_mulai: e.target.value})} />
            <Input placeholder="Kontak" value={formData.kontak || ''} onChange={e => setFormData({...formData, kontak: e.target.value})} />
            <Button type="submit" className="w-full">Simpan</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminPengasuhPage;