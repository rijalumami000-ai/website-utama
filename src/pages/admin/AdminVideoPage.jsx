import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Plus, Pencil, Trash2, Youtube, Eye, EyeOff } from 'lucide-react';
import VideoForm from '@/components/admin/VideoForm';

const AdminVideoPage = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVideo, setEditingVideo] = useState(null);
  const { toast } = useToast();

  const fetchVideos = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('video')
        .select('*')
        .order('urutan', { ascending: true })
        .order('created_at', { ascending: false });

      if (error) throw error;
      setVideos(data || []);
    } catch (err) {
      console.error(err);
      toast({ variant: 'destructive', title: 'Error', description: 'Gagal memuat data video' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('Yakin ingin menghapus video ini?')) {
      try {
        const { error } = await supabase.from('video').delete().eq('id', id);
        if (error) throw error;
        toast({ title: 'Berhasil', description: 'Video berhasil dihapus' });
        setVideos(videos.filter(v => v.id !== id));
      } catch (err) {
        toast({ variant: 'destructive', title: 'Gagal', description: 'Gagal menghapus video' });
      }
    }
  };

  const toggleStatus = async (video) => {
    const newStatus = video.status === 'active' ? 'inactive' : 'active';
    try {
      const { error } = await supabase.from('video').update({ status: newStatus }).eq('id', video.id);
      if (error) throw error;
      setVideos(videos.map(v => v.id === video.id ? { ...v, status: newStatus } : v));
      toast({ title: 'Berhasil', description: `Status diubah menjadi ${newStatus === 'active' ? 'Aktif' : 'Nonaktif'}` });
    } catch (err) {
      toast({ variant: 'destructive', title: 'Gagal', description: 'Gagal mengubah status' });
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2 text-gray-900">
            <Youtube className="w-7 h-7 text-red-600" />
            Manajemen Video Galeri
          </h1>
          <p className="text-gray-500 text-sm mt-1">Kelola video YouTube yang ditampilkan di halaman Galeri Video</p>
        </div>
        <Button onClick={() => { setEditingVideo(null); setIsModalOpen(true); }} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="w-4 h-4 mr-2" /> Tambah Video
        </Button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-12 flex justify-center"><Loader2 className="w-8 h-8 text-blue-600 animate-spin" /></div>
        ) : videos.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <Youtube className="w-12 h-12 mx-auto text-gray-300 mb-3" />
            <p>Belum ada video yang ditambahkan.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-sm">
                  <th className="p-4 font-semibold text-gray-600 w-24">Thumbnail</th>
                  <th className="p-4 font-semibold text-gray-600">Judul & YouTube ID</th>
                  <th className="p-4 font-semibold text-gray-600 w-24 text-center">Urutan</th>
                  <th className="p-4 font-semibold text-gray-600 w-24 text-center">Status</th>
                  <th className="p-4 font-semibold text-gray-600 w-32 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {videos.map(video => (
                  <tr key={video.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="p-4">
                      <div className="w-20 h-14 bg-gray-200 rounded overflow-hidden relative group">
                        <img src={video.thumbnail_url} alt="thumbnail" className="w-full h-full object-cover" />
                      </div>
                    </td>
                    <td className="p-4">
                      <p className="font-semibold text-gray-900 line-clamp-1">{video.judul}</p>
                      <a href={video.youtube_url} target="_blank" rel="noreferrer" className="text-xs text-blue-600 hover:underline flex items-center gap-1 mt-1">
                        <Youtube className="w-3 h-3" /> {video.youtube_id}
                      </a>
                    </td>
                    <td className="p-4 text-center text-gray-600 font-medium">{video.urutan}</td>
                    <td className="p-4 text-center">
                      <button 
                        onClick={() => toggleStatus(video)}
                        className={`px-2.5 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1 transition-colors ${
                          video.status === 'active' ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {video.status === 'active' ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                        {video.status === 'active' ? 'Aktif' : 'Nonaktif'}
                      </button>
                    </td>
                    <td className="p-4 text-right whitespace-nowrap">
                      <Button variant="ghost" size="icon" onClick={() => { setEditingVideo(video); setIsModalOpen(true); }} className="text-blue-600 hover:bg-blue-50">
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(video.id)} className="text-red-600 hover:bg-red-50">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-5 border-b bg-gray-50 flex items-center justify-between">
              <h2 className="text-lg font-bold flex items-center gap-2">
                {editingVideo ? <Pencil className="w-5 h-5 text-blue-600"/> : <Plus className="w-5 h-5 text-blue-600"/>}
                {editingVideo ? 'Edit Video' : 'Tambah Video Baru'}
              </h2>
            </div>
            <div className="p-6 overflow-y-auto">
              <VideoForm 
                initialData={editingVideo} 
                onSuccess={() => { setIsModalOpen(false); fetchVideos(); }} 
                onCancel={() => setIsModalOpen(false)} 
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminVideoPage;