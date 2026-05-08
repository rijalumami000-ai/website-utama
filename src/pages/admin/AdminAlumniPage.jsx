import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { Plus, Trash2, Pencil, Loader2, Upload, Filter, Calendar } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useImageUpload } from '@/hooks/useImageUpload';
import { motion, AnimatePresence } from 'framer-motion';

const AdminAlumniPage = () => {
  const [items, setItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [selectedYear, setSelectedYear] = useState('Semua');
  const [formData, setFormData] = useState({ nama: '', tahun_lulus: '', foto: '' });
  const { toast } = useToast();
  const { uploadImage, uploading } = useImageUpload();

  const years = ['Semua', '2024', '2023', '2022', '2021', '2020'];

  const fetch = async () => {
    try {
      const { data, error } = await supabase.from('alumni').select('*').order('tahun_lulus', { ascending: false });
      if (error) throw error;
      setItems(data || []);
      setFilteredItems(data || []);
    } catch (err) {
      console.error('Error fetching alumni:', err);
      toast({ variant: 'destructive', description: 'Gagal memuat data alumni' });
    }
  };

  useEffect(() => { fetch(); }, []);

  useEffect(() => {
    if (selectedYear === 'Semua') {
      setFilteredItems(items);
    } else {
      setFilteredItems(items.filter(item => String(item.tahun_lulus) === selectedYear));
    }
  }, [selectedYear, items]);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = await uploadImage(file, 'alumni');
      if (url) {
        setFormData(prev => ({ ...prev, foto: url }));
      }
    }
  };

  const handleEdit = (item) => {
    setEditing(item);
    setFormData({
      nama: item.nama,
      tahun_lulus: item.tahun_lulus,
      foto: item.foto || ''
    });
    setOpen(true);
  };

  const handleOpenChange = (val) => {
    setOpen(val);
    if (!val) {
      setEditing(null);
      setFormData({ nama: '', tahun_lulus: '', foto: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!formData.nama || !formData.tahun_lulus) throw new Error('Nama dan Tahun Lulus wajib diisi');
      
      if (editing) {
        const { error } = await supabase
          .from('alumni')
          .update(formData)
          .eq('id', editing.id);
        if (error) throw error;
        toast({ title: 'Berhasil memperbarui data alumni' });
      } else {
        const { error } = await supabase
          .from('alumni')
          .insert(formData);
        if (error) throw error;
        toast({ title: 'Berhasil menambahkan alumni' });
      }
      
      handleOpenChange(false);
      fetch();
    } catch (err) {
      toast({ variant: 'destructive', description: err.message });
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Hapus data ini?')) {
      await supabase.from('alumni').delete().eq('id', id);
      fetch();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h1 className="text-2xl font-bold">Manajemen Alumni</h1>
        <Button onClick={() => setOpen(true)} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="mr-2 h-4 w-4" /> Tambah Alumni
        </Button>
      </div>

      {/* Filter Tabs */}
      <div className="flex overflow-x-auto pb-2 gap-2 hide-scrollbar">
        {years.map(year => (
          <button
            key={year}
            onClick={() => setSelectedYear(year)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
              selectedYear === year 
                ? 'bg-blue-600 text-white shadow-md' 
                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            {year}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 min-h-[300px]">
        {filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-gray-400">
            <Filter className="w-12 h-12 mb-2 opacity-20" />
            <p>Tidak ada data alumni untuk tahun ini.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            <AnimatePresence>
              {filteredItems.map(item => (
                <motion.div 
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  key={item.id} 
                  className="bg-gray-50 p-4 rounded-xl text-center border border-gray-100 relative group hover:shadow-md transition-shadow"
                >
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                    <Button size="icon" variant="secondary" className="h-6 w-6 rounded-full" onClick={() => handleEdit(item)}>
                      <Pencil className="h-3 w-3" />
                    </Button>
                    <Button size="icon" variant="destructive" className="h-6 w-6 rounded-full" onClick={() => handleDelete(item.id)}>
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                  <div className="w-20 h-20 mx-auto rounded-full bg-white shadow-sm overflow-hidden mb-3 border-2 border-white">
                    <img src={item.foto || `https://ui-avatars.com/api/?name=${item.nama}`} alt={item.nama} className="w-full h-full object-cover" />
                  </div>
                  <p className="font-bold text-sm text-gray-900 truncate px-1">{item.nama}</p>
                  <div className="flex items-center justify-center gap-1 mt-1 text-xs text-blue-600 font-medium">
                    <Calendar className="w-3 h-3" />
                    <span>{item.tahun_lulus}</span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <h2 className="text-lg font-bold mb-4">{editing ? 'Edit Alumni' : 'Tambah Alumni Baru'}</h2>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Nama Alumni</label>
              <Input 
                placeholder="Nama Lengkap" 
                value={formData.nama} 
                onChange={e => setFormData({...formData, nama: e.target.value})} 
                required 
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Tahun Lulus</label>
              <Input 
                type="number" 
                placeholder="Contoh: 2024" 
                value={formData.tahun_lulus} 
                onChange={e => setFormData({...formData, tahun_lulus: e.target.value})} 
                required 
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Foto Alumni</label>
              <div className="flex items-center gap-4">
                {formData.foto && (
                  <img src={formData.foto} alt="Preview" className="w-16 h-16 rounded-full object-cover border" />
                )}
                <label className="cursor-pointer bg-blue-50 hover:bg-blue-100 text-blue-600 px-4 py-2 rounded-md flex items-center gap-2 transition-colors">
                  {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  <span>{uploading ? 'Mengupload...' : 'Upload Foto'}</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" disabled={uploading} />
                </label>
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={uploading}>
              {uploading ? 'Tunggu Sebentar...' : 'Simpan'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminAlumniPage;