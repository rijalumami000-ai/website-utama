import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import { Loader2, Plus, Pencil, Trash2, Search, User, PencilLine } from 'lucide-react';

const AdminGuruDiniyahPage = () => {
  const [gurus, setGurus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Form State
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    nama: '',
    alamat: '',
    mata_pelajaran: '',
    foto_url: ''
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const { toast } = useToast();

  useEffect(() => {
    fetchGurus();
  }, []);

  const fetchGurus = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('guru')
        .select('*')
        .eq('satuan_pendidikan', 'diniyah')
        .order('created_at', { ascending: false });
        
      if (error) throw error;
      setGurus(data || []);
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast({ variant: 'destructive', title: 'Error', description: 'Maksimal 5MB' });
      return;
    }

    try {
      setUploading(true);
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = `guru-diniyah/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('pesantren-images')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('pesantren-images')
        .getPublicUrl(filePath);

      setFormData(prev => ({ ...prev, foto_url: publicUrl }));
      toast({ title: 'Sukses', description: 'Foto berhasil diupload' });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Upload Gagal', description: error.message });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.nama) {
      toast({ variant: 'destructive', title: 'Error', description: 'Nama wajib diisi' });
      return;
    }

    try {
      setSaving(true);
      const payload = {
        ...formData,
        satuan_pendidikan: 'diniyah',
        updated_at: new Date().toISOString()
      };

      let error;
      if (editingId) {
        const { error: updateError } = await supabase
          .from('guru')
          .update(payload)
          .eq('id', editingId);
        error = updateError;
      } else {
        const { error: insertError } = await supabase
          .from('guru')
          .insert([payload]);
        error = insertError;
      }

      if (error) throw error;

      toast({ title: 'Sukses', description: `Data guru berhasil ${editingId ? 'diperbarui' : 'ditambahkan'}` });
      setIsDialogOpen(false);
      resetForm();
      fetchGurus();
    } catch (error) {
      toast({ variant: 'destructive', title: 'Gagal', description: error.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin ingin menghapus data guru ini?')) return;

    try {
      const { error } = await supabase.from('guru').delete().eq('id', id);
      if (error) throw error;
      
      toast({ title: 'Sukses', description: 'Data guru dihapus' });
      fetchGurus();
    } catch (error) {
      toast({ variant: 'destructive', title: 'Gagal', description: error.message });
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({ nama: '', alamat: '', mata_pelajaran: '', foto_url: '' });
  };

  const filteredGurus = gurus.filter(g => 
    g.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (g.mata_pelajaran && g.mata_pelajaran.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manajemen Guru Diniyah</h1>
          <p className="text-gray-500">Kelola data pengajar Madrasah Diniyah</p>
        </div>
        <Button onClick={() => { resetForm(); setIsDialogOpen(true); }} className="bg-emerald-600 hover:bg-emerald-700">
          <Plus className="w-4 h-4 mr-2" /> Tambah Guru
        </Button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input 
            placeholder="Cari nama atau mata pelajaran..." 
            className="pl-9 max-w-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="flex justify-center p-8"><Loader2 className="animate-spin text-emerald-600" /></div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[100px]">Foto</TableHead>
                  <TableHead>Nama Lengkap</TableHead>
                  <TableHead>Mata Pelajaran</TableHead>
                  <TableHead>Alamat</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredGurus.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                      Tidak ada data guru ditemukan.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredGurus.map((guru) => (
                    <TableRow key={guru.id}>
                      <TableCell>
                        <div className="w-10 h-10 rounded-full bg-gray-100 overflow-hidden">
                          {guru.foto_url ? (
                            <img src={guru.foto_url} alt={guru.nama} className="w-full h-full object-cover" />
                          ) : (
                            <User className="w-full h-full p-2 text-gray-400" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{guru.nama}</TableCell>
                      <TableCell>
                        {guru.mata_pelajaran ? (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                            {guru.mata_pelajaran}
                          </span>
                        ) : '-'}
                      </TableCell>
                      <TableCell className="text-gray-500 truncate max-w-[150px]">{guru.alamat || '-'}</TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button variant="ghost" size="icon" onClick={() => {
                          setEditingId(guru.id);
                          setFormData({
                            nama: guru.nama,
                            alamat: guru.alamat || '',
                            mata_pelajaran: guru.mata_pelajaran || '',
                            foto_url: guru.foto_url || ''
                          });
                          setIsDialogOpen(true);
                        }}>
                          <Pencil className="w-4 h-4 text-gray-600" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(guru.id)}>
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Data Guru' : 'Tambah Guru Baru'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 py-4">
            
            <div className="flex justify-center mb-6">
               <div className="relative group w-32 h-32 bg-gray-100 rounded-full overflow-hidden border-4 border-white shadow-lg">
                 {formData.foto_url ? (
                   <img src={formData.foto_url} className="w-full h-full object-cover" alt="Preview" />
                 ) : (
                   <div className="flex items-center justify-center w-full h-full text-gray-400">
                     <User className="w-12 h-12" />
                   </div>
                 )}
                 <label className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                    {uploading ? <Loader2 className="animate-spin text-white" /> : <span className="text-white text-xs font-medium">Ubah Foto</span>}
                    <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
                 </label>
               </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="nama">Nama Lengkap <span className="text-red-500">*</span></Label>
              <Input id="nama" value={formData.nama} onChange={e => setFormData({...formData, nama: e.target.value})} placeholder="Nama lengkap guru" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="mapel">Mata Pelajaran</Label>
              <Input id="mapel" value={formData.mata_pelajaran} onChange={e => setFormData({...formData, mata_pelajaran: e.target.value})} placeholder="Contoh: Fiqih, Bahasa Arab" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="alamat">Alamat</Label>
              <Input id="alamat" value={formData.alamat} onChange={e => setFormData({...formData, alamat: e.target.value})} placeholder="Alamat domisili" />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Batal</Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700" disabled={saving || uploading}>
                {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Simpan Data
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminGuruDiniyahPage;