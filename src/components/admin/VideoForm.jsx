import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useYouTubeExtractor } from '@/hooks/useYouTubeExtractor';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Save, X, Youtube } from 'lucide-react';

const VideoForm = ({ initialData, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    judul: '',
    deskripsi: '',
    youtube_url: '',
    status: 'active',
    urutan: 0
  });
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);
  const { validate } = useYouTubeExtractor();
  const { toast } = useToast();

  useEffect(() => {
    if (initialData) {
      setFormData({
        judul: initialData.judul || '',
        deskripsi: initialData.deskripsi || '',
        youtube_url: initialData.youtube_url || '',
        status: initialData.status || 'active',
        urutan: initialData.urutan || 0
      });
      setPreview(initialData.thumbnail_url);
    }
  }, [initialData]);

  const handleUrlChange = (e) => {
    const val = e.target.value;
    setFormData(prev => ({ ...prev, youtube_url: val }));
    
    if (val) {
      const { isValid, thumbnailUrl } = validate(val);
      if (isValid) setPreview(thumbnailUrl);
      else setPreview(null);
    } else {
      setPreview(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.judul.trim()) {
      toast({ variant: 'destructive', title: 'Error', description: 'Judul wajib diisi' });
      return;
    }

    const { isValid, youtubeId, thumbnailUrl, error } = validate(formData.youtube_url);
    if (!isValid) {
      toast({ variant: 'destructive', title: 'Error', description: error });
      return;
    }

    setLoading(true);
    try {
      const payload = {
        judul: formData.judul,
        deskripsi: formData.deskripsi,
        youtube_url: formData.youtube_url,
        youtube_id: youtubeId,
        thumbnail_url: thumbnailUrl,
        status: formData.status,
        urutan: parseInt(formData.urutan) || 0,
        updated_at: new Date().toISOString()
      };

      if (initialData?.id) {
        const { error: updateError } = await supabase.from('video').update(payload).eq('id', initialData.id);
        if (updateError) throw updateError;
        toast({ title: 'Berhasil', description: 'Video berhasil diperbarui' });
      } else {
        const { error: insertError } = await supabase.from('video').insert([payload]);
        if (insertError) throw insertError;
        toast({ title: 'Berhasil', description: 'Video berhasil ditambahkan' });
      }
      onSuccess();
    } catch (err) {
      console.error(err);
      toast({ variant: 'destructive', title: 'Gagal', description: 'Terjadi kesalahan saat menyimpan video' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">Judul Video <span className="text-red-500">*</span></label>
        <Input 
          required 
          maxLength={255}
          value={formData.judul} 
          onChange={e => setFormData({...formData, judul: e.target.value})} 
          placeholder="Masukkan judul video..."
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">URL atau ID YouTube <span className="text-red-500">*</span></label>
        <Input 
          required 
          value={formData.youtube_url} 
          onChange={handleUrlChange} 
          placeholder="https://youtube.com/watch?v=... atau ID video"
        />
        {preview && (
          <div className="mt-3 relative rounded-lg overflow-hidden border border-gray-200 aspect-video w-full max-w-sm">
            <img src={preview} alt="Thumbnail preview" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/10 flex items-center justify-center">
              <Youtube className="w-10 h-10 text-white opacity-80" />
            </div>
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Deskripsi</label>
        <Textarea 
          maxLength={1000}
          rows={3}
          value={formData.deskripsi} 
          onChange={e => setFormData({...formData, deskripsi: e.target.value})} 
          placeholder="Opsional. Maksimal 1000 karakter."
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Status</label>
          <select 
            value={formData.status} 
            onChange={e => setFormData({...formData, status: e.target.value})}
            className="w-full border-gray-200 rounded-md focus:ring-blue-500 focus:border-blue-500 h-10 px-3 text-sm"
          >
            <option value="active">Aktif</option>
            <option value="inactive">Nonaktif</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Urutan</label>
          <Input 
            type="number" 
            value={formData.urutan} 
            onChange={e => setFormData({...formData, urutan: e.target.value})} 
          />
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>
          <X className="w-4 h-4 mr-2" /> Batal
        </Button>
        <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white">
          {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          Simpan
        </Button>
      </div>
    </form>
  );
};

export default VideoForm;