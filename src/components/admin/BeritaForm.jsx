import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { Loader2 } from 'lucide-react';

const BeritaForm = ({ open, onClose, beritaToEdit, onSuccess }) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    category: 'Umum',
    content: '',
    excerpt: '',
    image_url: '',
    gambar_url_1: '',
    gambar_url_2: '',
    gambar_url_3: '',
    gambar_url_4: '',
    dibuat_oleh: '',
    published_at: new Date().toISOString().split('T')[0],
    status: 'Published'
  });

  useEffect(() => {
    if (beritaToEdit) {
      setFormData({
        title: beritaToEdit.title,
        category: beritaToEdit.category,
        content: beritaToEdit.content || '',
        excerpt: beritaToEdit.excerpt || '',
        image_url: beritaToEdit.image_url || '',
        gambar_url_1: beritaToEdit.gambar_url_1 || '',
        gambar_url_2: beritaToEdit.gambar_url_2 || '',
        gambar_url_3: beritaToEdit.gambar_url_3 || '',
        gambar_url_4: beritaToEdit.gambar_url_4 || '',
        dibuat_oleh: beritaToEdit.dibuat_oleh || '',
        published_at: beritaToEdit.published_at ? beritaToEdit.published_at.split('T')[0] : new Date().toISOString().split('T')[0],
        status: beritaToEdit.status || 'Published'
      });
    } else {
      setFormData({
        title: '',
        category: 'Umum',
        content: '',
        excerpt: '',
        image_url: '',
        gambar_url_1: '',
        gambar_url_2: '',
        gambar_url_3: '',
        gambar_url_4: '',
        dibuat_oleh: '',
        published_at: new Date().toISOString().split('T')[0],
        status: 'Published'
      });
    }
  }, [beritaToEdit, open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (beritaToEdit) {
        const { error } = await supabase
          .from('berita')
          .update(formData)
          .eq('id', beritaToEdit.id);
        if (error) throw error;
        toast({ title: 'Berhasil', description: 'Berita berhasil diperbarui' });
      } else {
        const { error } = await supabase
          .from('berita')
          .insert([formData]);
        if (error) throw error;
        toast({ title: 'Berhasil', description: 'Berita baru berhasil ditambahkan' });
      }
      onSuccess();
      onClose();
    } catch (error) {
      console.error(error);
      toast({ 
        variant: 'destructive',
        title: 'Gagal', 
        description: error.message 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{beritaToEdit ? 'Edit Berita' : 'Tambah Berita Baru'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div className="space-y-2 col-span-2">
                <Label htmlFor="title">Judul Berita</Label>
                <Input
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Masukkan judul berita"
                  required
                />
             </div>

             <div className="space-y-2">
                <Label htmlFor="category">Kategori</Label>
                <Select 
                  value={formData.category} 
                  onValueChange={(val) => handleSelectChange('category', val)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih kategori" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Umum">Umum</SelectItem>
                    <SelectItem value="Akademik">Akademik</SelectItem>
                    <SelectItem value="Kegiatan">Kegiatan</SelectItem>
                    <SelectItem value="Pengumuman">Pengumuman</SelectItem>
                    <SelectItem value="Prestasi">Prestasi</SelectItem>
                    <SelectItem value="Fasilitas">Fasilitas</SelectItem>
                  </SelectContent>
                </Select>
             </div>
              
             <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select 
                  value={formData.status} 
                  onValueChange={(val) => handleSelectChange('status', val)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Draft">Draft</SelectItem>
                    <SelectItem value="Published">Published</SelectItem>
                    <SelectItem value="Archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
             </div>

             <div className="space-y-2">
                <Label htmlFor="published_at">Tanggal Publikasi</Label>
                <Input
                  id="published_at"
                  name="published_at"
                  type="date"
                  value={formData.published_at}
                  onChange={handleChange}
                />
             </div>

             <div className="space-y-2">
                <Label htmlFor="dibuat_oleh">Dibuat Oleh</Label>
                <Input
                  id="dibuat_oleh"
                  name="dibuat_oleh"
                  value={formData.dibuat_oleh}
                  onChange={handleChange}
                  placeholder="Nama Penulis"
                />
             </div>
          </div>

          <div className="space-y-2 border-t pt-4 mt-4">
             <h3 className="font-semibold text-sm text-gray-700">Galeri Gambar</h3>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div className="space-y-2">
                 <Label htmlFor="image_url">Gambar Utama (Cover)</Label>
                 <Input
                   id="image_url"
                   name="image_url"
                   value={formData.image_url}
                   onChange={handleChange}
                   placeholder="https://..."
                 />
               </div>
               <div className="space-y-2">
                 <Label htmlFor="gambar_url_1">Gambar 1</Label>
                 <Input
                   id="gambar_url_1"
                   name="gambar_url_1"
                   value={formData.gambar_url_1}
                   onChange={handleChange}
                   placeholder="https://..."
                 />
               </div>
               <div className="space-y-2">
                 <Label htmlFor="gambar_url_2">Gambar 2</Label>
                 <Input
                   id="gambar_url_2"
                   name="gambar_url_2"
                   value={formData.gambar_url_2}
                   onChange={handleChange}
                   placeholder="https://..."
                 />
               </div>
               <div className="space-y-2">
                 <Label htmlFor="gambar_url_3">Gambar 3</Label>
                 <Input
                   id="gambar_url_3"
                   name="gambar_url_3"
                   value={formData.gambar_url_3}
                   onChange={handleChange}
                   placeholder="https://..."
                 />
               </div>
               <div className="space-y-2">
                 <Label htmlFor="gambar_url_4">Gambar 4</Label>
                 <Input
                   id="gambar_url_4"
                   name="gambar_url_4"
                   value={formData.gambar_url_4}
                   onChange={handleChange}
                   placeholder="https://..."
                 />
               </div>
             </div>
          </div>

          <div className="space-y-2 border-t pt-4">
            <Label htmlFor="excerpt">Ringkasan (Excerpt)</Label>
            <Textarea
              id="excerpt"
              name="excerpt"
              value={formData.excerpt}
              onChange={handleChange}
              placeholder="Ringkasan singkat untuk tampilan kartu"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="content">Konten Lengkap</Label>
            <Textarea
              id="content"
              name="content"
              value={formData.content}
              onChange={handleChange}
              placeholder="Isi berita lengkap..."
              rows={6}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Batal
            </Button>
            <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {beritaToEdit ? 'Simpan Perubahan' : 'Simpan Berita'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default BeritaForm;