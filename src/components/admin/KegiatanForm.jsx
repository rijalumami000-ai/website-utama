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

const KegiatanForm = ({ open, onClose, kegiatanToEdit, onSuccess }) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    category: 'Kajian',
    description: '',
    start_date: new Date().toISOString().split('T')[0],
    end_date: '',
    time: '',
    location: '',
    image_url: '',
    gambar_url_1: '',
    gambar_url_2: '',
    gambar_url_3: '',
    gambar_url_4: '',
    dibuat_oleh: '',
    status: 'Upcoming'
  });

  useEffect(() => {
    if (kegiatanToEdit) {
      setFormData({
        title: kegiatanToEdit.title,
        category: kegiatanToEdit.category,
        description: kegiatanToEdit.description || '',
        start_date: kegiatanToEdit.start_date ? kegiatanToEdit.start_date.split('T')[0] : new Date().toISOString().split('T')[0],
        end_date: kegiatanToEdit.end_date ? kegiatanToEdit.end_date.split('T')[0] : '',
        time: kegiatanToEdit.time || '',
        location: kegiatanToEdit.location || '',
        image_url: kegiatanToEdit.image_url || '',
        gambar_url_1: kegiatanToEdit.gambar_url_1 || '',
        gambar_url_2: kegiatanToEdit.gambar_url_2 || '',
        gambar_url_3: kegiatanToEdit.gambar_url_3 || '',
        gambar_url_4: kegiatanToEdit.gambar_url_4 || '',
        dibuat_oleh: kegiatanToEdit.dibuat_oleh || '',
        status: kegiatanToEdit.status || 'Upcoming'
      });
    } else {
      setFormData({
        title: '',
        category: 'Kajian',
        description: '',
        start_date: new Date().toISOString().split('T')[0],
        end_date: '',
        time: '',
        location: '',
        image_url: '',
        gambar_url_1: '',
        gambar_url_2: '',
        gambar_url_3: '',
        gambar_url_4: '',
        dibuat_oleh: '',
        status: 'Upcoming'
      });
    }
  }, [kegiatanToEdit, open]);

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
      if (kegiatanToEdit) {
        const { error } = await supabase
          .from('kegiatan')
          .update(formData)
          .eq('id', kegiatanToEdit.id);
        if (error) throw error;
        toast({ title: 'Berhasil', description: 'Kegiatan berhasil diperbarui' });
      } else {
        const { error } = await supabase
          .from('kegiatan')
          .insert([formData]);
        if (error) throw error;
        toast({ title: 'Berhasil', description: 'Kegiatan baru berhasil ditambahkan' });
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
          <DialogTitle>{kegiatanToEdit ? 'Edit Kegiatan' : 'Tambah Kegiatan Baru'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div className="space-y-2 col-span-2">
                <Label htmlFor="title">Nama Kegiatan</Label>
                <Input
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Masukkan nama kegiatan"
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
                    <SelectItem value="Kajian">Kajian</SelectItem>
                    <SelectItem value="Workshop">Workshop</SelectItem>
                    <SelectItem value="Praktik">Praktik</SelectItem>
                    <SelectItem value="Lomba">Lomba</SelectItem>
                    <SelectItem value="Sosial">Sosial</SelectItem>
                    <SelectItem value="Pelatihan">Pelatihan</SelectItem>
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
                    <SelectItem value="Upcoming">Upcoming</SelectItem>
                    <SelectItem value="Ongoing">Ongoing</SelectItem>
                    <SelectItem value="Completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
             </div>
             
             <div className="space-y-2">
                <Label htmlFor="start_date">Tanggal Mulai</Label>
                <Input
                  id="start_date"
                  name="start_date"
                  type="date"
                  value={formData.start_date}
                  onChange={handleChange}
                  required
                />
             </div>
             <div className="space-y-2">
                <Label htmlFor="end_date">Tanggal Selesai (Opsional)</Label>
                <Input
                  id="end_date"
                  name="end_date"
                  type="date"
                  value={formData.end_date}
                  onChange={handleChange}
                />
             </div>

             <div className="space-y-2">
                <Label htmlFor="time">Waktu</Label>
                <Input
                  id="time"
                  name="time"
                  value={formData.time}
                  onChange={handleChange}
                  placeholder="09:00 - 12:00 WIB"
                />
             </div>
             <div className="space-y-2">
                <Label htmlFor="location">Lokasi</Label>
                <Input
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="Lokasi kegiatan"
                />
             </div>
             
             <div className="space-y-2">
                <Label htmlFor="dibuat_oleh">Dibuat Oleh</Label>
                <Input
                  id="dibuat_oleh"
                  name="dibuat_oleh"
                  value={formData.dibuat_oleh}
                  onChange={handleChange}
                  placeholder="Nama Penyelenggara"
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
            <Label htmlFor="description">Deskripsi</Label>
            <Textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Deskripsi detail kegiatan..."
              rows={4}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Batal
            </Button>
            <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {kegiatanToEdit ? 'Simpan Perubahan' : 'Simpan Kegiatan'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default KegiatanForm;