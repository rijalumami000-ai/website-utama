import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Plus, Edit, Trash2, Image as ImageIcon, Filter, GripVertical, X } from 'lucide-react';
import { useImageUpload } from '@/hooks/useImageUpload';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const SortablePhotoCard = ({ photo, onEdit, onDelete }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: photo.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    opacity: isDragging ? 0.8 : 1,
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      className={`bg-white border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col group ${isDragging ? 'ring-2 ring-blue-500' : ''}`}
    >
      <div className="relative aspect-square bg-gray-100 border-b">
        <img src={photo.foto_url} alt={photo.judul || 'Foto'} className="w-full h-full object-cover" />
        <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm p-1.5 rounded cursor-grab active:cursor-grabbing shadow-sm text-gray-500 hover:text-gray-900" {...attributes} {...listeners}>
          <GripVertical className="w-4 h-4" />
        </div>
        <div className="absolute top-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded-full backdrop-blur-sm">
          #{photo.urutan}
        </div>
      </div>
      <div className="p-4 flex-grow flex flex-col">
        <h4 className="font-bold text-sm text-gray-900 mb-1 truncate">{photo.judul || 'Tanpa Judul'}</h4>
        <p className="text-xs text-gray-500 line-clamp-2 mb-3 flex-grow">{photo.deskripsi || 'Tidak ada deskripsi'}</p>
        <div className="flex items-center gap-2 mt-auto pt-3 border-t">
          <Button variant="outline" size="sm" className="flex-1 h-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50" onClick={() => onEdit(photo)}>
            <Edit className="w-3.5 h-3.5 mr-1.5" /> Edit
          </Button>
          <Button variant="outline" size="sm" className="flex-1 h-8 text-red-600 hover:text-red-700 hover:bg-red-50" onClick={() => onDelete(photo.id)}>
            <Trash2 className="w-3.5 h-3.5 mr-1.5" /> Hapus
          </Button>
        </div>
      </div>
    </div>
  );
};

const AdminGaleriFotoPage = () => {
  const [categories, setCategories] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedKategoriId, setSelectedKategoriId] = useState('');
  const [formData, setFormData] = useState({ id: null, foto_url: '', judul: '', deskripsi: '', file: null, preview: null });
  const [uploadingState, setUploadingState] = useState(false);
  const { toast } = useToast();
  const { uploadImage } = useImageUpload();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const fetchCategories = async () => {
    const { data } = await supabase.from('galeri_kategori').select('*').order('nama');
    setCategories(data || []);
    if (data?.length > 0 && !selectedKategoriId) {
      setSelectedKategoriId(data[0].id);
    }
  };

  const fetchPhotos = async (kategoriId) => {
    if (!kategoriId) return;
    setLoading(true);
    const { data } = await supabase
      .from('galeri_foto')
      .select('*')
      .eq('kategori_id', kategoriId)
      .order('urutan', { ascending: true });
    setPhotos(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (selectedKategoriId) fetchPhotos(selectedKategoriId);
  }, [selectedKategoriId]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validation
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      toast({ variant: 'destructive', title: 'Format tidak valid', description: 'Hanya menerima .jpg, .png, atau .webp' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast({ variant: 'destructive', title: 'File terlalu besar', description: 'Maksimal ukuran file adalah 5MB' });
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setFormData({ ...formData, file, preview: previewUrl });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedKategoriId) {
      toast({ variant: 'destructive', title: 'Error', description: 'Pilih kategori terlebih dahulu' });
      return;
    }

    if (!formData.id && !formData.file) {
      toast({ variant: 'destructive', title: 'Error', description: 'Foto wajib diunggah' });
      return;
    }

    setUploadingState(true);
    try {
      let finalFotoUrl = formData.foto_url;

      if (formData.file) {
        // Upload new image
        const url = await uploadImage(formData.file, `galeri/${selectedKategoriId}`);
        if (!url) throw new Error('Gagal mengunggah gambar');
        finalFotoUrl = url;
      }

      const payload = {
        kategori_id: selectedKategoriId,
        foto_url: finalFotoUrl,
        judul: formData.judul || null,
        deskripsi: formData.deskripsi || null,
        updated_at: new Date().toISOString()
      };

      if (formData.id) {
        // Update
        const { error } = await supabase.from('galeri_foto').update(payload).eq('id', formData.id);
        if (error) throw error;
        toast({ title: 'Berhasil', description: 'Data foto berhasil diperbarui.' });
      } else {
        // Insert
        // Get max urutan
        const maxUrutan = photos.length > 0 ? Math.max(...photos.map(p => p.urutan || 0)) : 0;
        payload.urutan = maxUrutan + 1;
        
        const { error } = await supabase.from('galeri_foto').insert([payload]);
        if (error) throw error;
        toast({ title: 'Berhasil', description: 'Foto baru berhasil ditambahkan.' });
      }

      setIsModalOpen(false);
      fetchPhotos(selectedKategoriId);
    } catch (err) {
      toast({ variant: 'destructive', title: 'Gagal', description: err.message });
    } finally {
      setUploadingState(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus foto ini?')) {
      const { error } = await supabase.from('galeri_foto').delete().eq('id', id);
      if (error) {
        toast({ variant: 'destructive', title: 'Gagal', description: error.message });
      } else {
        toast({ title: 'Berhasil', description: 'Foto berhasil dihapus.' });
        fetchPhotos(selectedKategoriId);
      }
    }
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = photos.findIndex((p) => p.id === active.id);
    const newIndex = photos.findIndex((p) => p.id === over.id);

    const reorderedPhotos = arrayMove(photos, oldIndex, newIndex);
    
    // Optimistic update
    const updatedPhotos = reorderedPhotos.map((photo, index) => ({
      ...photo,
      urutan: index + 1
    }));
    setPhotos(updatedPhotos);

    // Save to db
    try {
      const updates = updatedPhotos.map((p) => ({
        id: p.id,
        kategori_id: p.kategori_id,
        foto_url: p.foto_url,
        urutan: p.urutan
      }));
      
      const { error } = await supabase.from('galeri_foto').upsert(updates);
      if (error) throw error;
      toast({ title: 'Berhasil', description: 'Urutan foto diperbarui.' });
    } catch (err) {
      toast({ variant: 'destructive', title: 'Gagal', description: 'Gagal menyimpan urutan baru' });
      fetchPhotos(selectedKategoriId); // revert on error
    }
  };

  const openAddModal = () => {
    setFormData({ id: null, foto_url: '', judul: '', deskripsi: '', file: null, preview: null });
    setIsModalOpen(true);
  };

  const openEditModal = (photo) => {
    setFormData({
      id: photo.id,
      foto_url: photo.foto_url,
      judul: photo.judul || '',
      deskripsi: photo.deskripsi || '',
      file: null,
      preview: photo.foto_url
    });
    setIsModalOpen(true);
  };

  const selectedCategoryData = categories.find(c => c.id === selectedKategoriId);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2 text-gray-900">
            <ImageIcon className="text-blue-600 w-7 h-7" /> 
            Manajemen Foto Galeri
          </h1>
          <p className="text-sm text-gray-500 mt-1">Kelola dan urutkan foto berdasarkan kategori</p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-50 px-4 py-2.5 rounded-xl border border-gray-200 w-full sm:w-auto">
             <Filter className="w-4 h-4 text-gray-500" />
             <select 
               className="bg-transparent border-none text-sm outline-none font-medium text-gray-700 w-full sm:w-48 cursor-pointer"
               value={selectedKategoriId}
               onChange={e => setSelectedKategoriId(e.target.value)}
             >
               <option value="" disabled>Pilih Kategori</option>
               {categories.map(c => <option key={c.id} value={c.id}>{c.nama}</option>)}
             </select>
          </div>
          <Button onClick={openAddModal} disabled={!selectedKategoriId} className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700">
            <Plus className="w-4 h-4 mr-2" /> Tambah Foto
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 min-h-[400px]">
        {selectedKategoriId ? (
          <>
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-800">
                Menampilkan foto untuk: <span className="text-blue-600">{selectedCategoryData?.nama}</span>
              </h2>
              <span className="text-sm bg-blue-50 text-blue-700 px-3 py-1 rounded-full font-medium">
                {photos.length} Foto
              </span>
            </div>

            {loading ? (
              <div className="flex justify-center items-center py-20">
                <Loader2 className="animate-spin text-blue-600 w-8 h-8" />
              </div>
            ) : photos.length === 0 ? (
              <div className="text-center py-20 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50">
                <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <h3 className="text-gray-900 font-medium">Belum ada foto</h3>
                <p className="text-gray-500 text-sm mt-1 mb-4">Mulai tambahkan foto ke kategori ini</p>
                <Button onClick={openAddModal} variant="outline" className="bg-white">Tambah Foto Pertama</Button>
              </div>
            ) : (
              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={photos.map(p => p.id)} strategy={rectSortingStrategy}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                    {photos.map(photo => (
                      <SortablePhotoCard 
                        key={photo.id} 
                        photo={photo} 
                        onEdit={openEditModal}
                        onDelete={handleDelete}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            )}
          </>
        ) : (
          <div className="text-center py-20">
            <Filter className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Silakan pilih kategori terlebih dahulu</p>
          </div>
        )}
      </div>

      {/* Modal Add/Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between p-5 border-b">
              <h2 className="text-lg font-bold text-gray-900">{formData.id ? 'Edit Foto' : 'Tambah Foto Baru'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-5 space-y-5 overflow-y-auto custom-scrollbar">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Foto {formData.id ? '(Opsional)' : '*'}</label>
                <div className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center hover:bg-gray-50 transition-colors relative group">
                  {formData.preview ? (
                    <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-gray-100">
                      <img src={formData.preview} alt="Preview" className="w-full h-full object-contain" />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="text-white text-sm font-medium">Klik untuk mengubah</span>
                      </div>
                    </div>
                  ) : (
                    <div className="py-6">
                      <ImageIcon className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                      <p className="text-sm text-gray-500">Klik untuk memilih foto</p>
                      <p className="text-xs text-gray-400 mt-1">Format: JPG, PNG, WEBP. Maks 5MB.</p>
                    </div>
                  )}
                  <input 
                    type="file" 
                    accept=".jpg,.jpeg,.png,.webp" 
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Judul (Opsional)</label>
                <Input 
                  value={formData.judul} 
                  onChange={e => setFormData({...formData, judul: e.target.value})} 
                  placeholder="Masukkan judul foto" 
                  maxLength={100}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Deskripsi (Opsional)</label>
                <Textarea 
                  value={formData.deskripsi} 
                  onChange={e => setFormData({...formData, deskripsi: e.target.value})} 
                  placeholder="Keterangan singkat mengenai foto ini..." 
                  rows={3}
                  maxLength={500}
                />
              </div>
            </form>

            <div className="p-5 border-t bg-gray-50 flex justify-end gap-3 mt-auto">
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Batal</Button>
              <Button onClick={handleSubmit} disabled={uploadingState} className="bg-blue-600 hover:bg-blue-700 min-w-[100px]">
                {uploadingState ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Simpan'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminGaleriFotoPage;