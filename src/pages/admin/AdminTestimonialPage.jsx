import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { Loader2, Plus, Pencil, Trash2, Search, MessageCircle, User } from 'lucide-react';

const AdminTestimonialPage = () => {
  const [dataList, setDataList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Form State
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    nama: '',
    text: '',
    foto_url: '',
    tipe: 'alumni' // Default value
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const { toast } = useToast();

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const fetchTestimonials = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('testimonial')
        .select('*')
        .order('created_at', { ascending: false });
        
      if (error) throw error;
      setDataList(data || []);
    } catch (error) {
      console.error("Error fetching testimonials:", error);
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
      const fileName = `${Date.now()}_${Math.random().toString(36).substr(2, 5)}.${fileExt}`;
      const filePath = `testimonial/${fileName}`;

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
    if (!formData.nama || !formData.text || !formData.tipe) {
      toast({ variant: 'destructive', title: 'Error', description: 'Nama, Testimonial, dan Tipe wajib diisi' });
      return;
    }

    try {
      setSaving(true);
      const payload = {
        ...formData,
        updated_at: new Date().toISOString()
      };

      let error;
      if (editingId) {
        const { error: updateError } = await supabase
          .from('testimonial')
          .update(payload)
          .eq('id', editingId);
        error = updateError;
      } else {
        const { error: insertError } = await supabase
          .from('testimonial')
          .insert([payload]);
        error = insertError;
      }

      if (error) throw error;

      toast({ title: 'Sukses', description: `Testimonial berhasil ${editingId ? 'diperbarui' : 'ditambahkan'}` });
      setIsDialogOpen(false);
      resetForm();
      fetchTestimonials();
    } catch (error) {
      toast({ variant: 'destructive', title: 'Gagal', description: error.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin ingin menghapus testimonial ini?')) return;

    try {
      const { error } = await supabase.from('testimonial').delete().eq('id', id);
      if (error) throw error;
      
      toast({ title: 'Sukses', description: 'Testimonial dihapus' });
      fetchTestimonials();
    } catch (error) {
      toast({ variant: 'destructive', title: 'Gagal', description: error.message });
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({ nama: '', text: '', foto_url: '', tipe: 'alumni' });
  };

  const filteredData = dataList.filter(item => 
    item.nama.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <MessageCircle className="w-6 h-6 text-purple-600" />
            Manajemen Testimonial
          </h1>
          <p className="text-gray-500">Kelola testimoni alumni dan wali santri.</p>
        </div>
        <Button onClick={() => { resetForm(); setIsDialogOpen(true); }} className="bg-purple-600 hover:bg-purple-700">
          <Plus className="w-4 h-4 mr-2" /> Tambah Testimonial
        </Button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input 
            placeholder="Cari nama..." 
            className="pl-9 max-w-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="flex justify-center p-8"><Loader2 className="animate-spin text-purple-600" /></div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[80px]">Foto</TableHead>
                  <TableHead>Nama</TableHead>
                  <TableHead>Tipe</TableHead>
                  <TableHead>Testimonial</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredData.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                      Tidak ada data testimonial.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredData.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="w-10 h-10 rounded-full bg-gray-100 overflow-hidden border border-gray-200">
                          {item.foto_url ? (
                            <img src={item.foto_url} alt={item.nama} className="w-full h-full object-cover" />
                          ) : (
                            <User className="w-full h-full p-2 text-gray-400" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{item.nama}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          item.tipe === 'alumni' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                        }`}>
                          {item.tipe === 'alumni' ? 'Alumni' : 'Wali Santri'}
                        </span>
                      </TableCell>
                      <TableCell className="text-gray-500 truncate max-w-[300px]">
                        "{item.text}"
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button variant="ghost" size="icon" onClick={() => {
                          setEditingId(item.id);
                          setFormData({
                            nama: item.nama,
                            text: item.text,
                            foto_url: item.foto_url || '',
                            tipe: item.tipe || 'alumni'
                          });
                          setIsDialogOpen(true);
                        }}>
                          <Pencil className="w-4 h-4 text-gray-600" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id)}>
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
            <DialogTitle>{editingId ? 'Edit Testimonial' : 'Tambah Testimonial Baru'}</DialogTitle>
            <DialogDescription>
              Tambahkan apa kata alumni atau wali santri tentang pesantren.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 py-4">
            
            <div className="flex justify-center mb-6">
               <div className="relative group w-24 h-24 bg-gray-100 rounded-full overflow-hidden border-4 border-white shadow-lg">
                 {formData.foto_url ? (
                   <img src={formData.foto_url} className="w-full h-full object-cover" alt="Preview" />
                 ) : (
                   <div className="flex items-center justify-center w-full h-full text-gray-400">
                     <User className="w-10 h-10" />
                   </div>
                 )}
                 <label className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                    {uploading ? <Loader2 className="animate-spin text-white w-5 h-5" /> : <span className="text-white text-xs font-medium">Ubah</span>}
                    <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
                 </label>
               </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="nama">Nama <span className="text-red-500">*</span></Label>
              <Input id="nama" value={formData.nama} onChange={e => setFormData({...formData, nama: e.target.value})} placeholder="Nama lengkap" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tipe">Tipe Testimonial <span className="text-red-500">*</span></Label>
              <Select 
                value={formData.tipe} 
                onValueChange={(value) => setFormData({...formData, tipe: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih Tipe" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="alumni">Alumni</SelectItem>
                  <SelectItem value="wali_santri">Wali Santri</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="text">Isi Testimonial <span className="text-red-500">*</span></Label>
              <Textarea 
                id="text" 
                value={formData.text} 
                onChange={e => setFormData({...formData, text: e.target.value})} 
                placeholder="Tulis testimoni di sini..." 
                rows={4}
                required 
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Batal</Button>
              <Button type="submit" className="bg-purple-600 hover:bg-purple-700" disabled={saving || uploading}>
                {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Simpan
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminTestimonialPage;