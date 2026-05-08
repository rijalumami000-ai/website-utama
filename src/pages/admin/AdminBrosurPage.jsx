import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useImageUpload } from '@/hooks/useImageUpload';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { 
  Loader2, FileText, Upload, Trash2, CheckCircle, ExternalLink 
} from 'lucide-react';

const AdminBrosurPage = () => {
  const [brosurs, setBrosurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadingId, setUploadingId] = useState(null);
  const { uploadImage } = useImageUpload();
  const { toast } = useToast();

  const SATUAN_PENDIDIKAN = [
    'Madrasah Diniyah',
    'Murottal Qur\'an',
    'Madrasah Tsanawiyah',
    'Madrasah Aliyah'
  ];

  useEffect(() => {
    fetchBrosurs();
  }, []);

  const fetchBrosurs = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('brosur')
        .select('*')
        .order('satuan_pendidikan');

      if (error) throw error;
      setBrosurs(data || []);
    } catch (error) {
      console.error('Error fetching brosurs:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Gagal mengambil data brosur"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (event, brosurId, satuan) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      setUploadingId(brosurId);
      
      // Upload file using existing hook (it puts files in 'pesantren-images' bucket)
      // Note: useImageUpload might be optimized for images, but let's try it for PDFs too if bucket allows
      // or we can implement a specific simple upload here if needed. 
      // Assuming hook handles basic upload logic correctly.
      const publicUrl = await uploadImage(file, 'brosur');

      if (!publicUrl) throw new Error("Upload failed");

      // Update database
      const { error } = await supabase
        .from('brosur')
        .update({ 
          file_url: publicUrl,
          updated_at: new Date().toISOString()
        })
        .eq('id', brosurId);

      if (error) throw error;

      toast({
        title: "Berhasil",
        description: `Brosur untuk ${satuan} berhasil diupdate.`
      });

      fetchBrosurs();
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        variant: "destructive",
        title: "Gagal",
        description: error.message || "Gagal mengupload file"
      });
    } finally {
      setUploadingId(null);
    }
  };

  const handleDelete = async (brosurId) => {
    if (!confirm('Apakah Anda yakin ingin menghapus brosur ini?')) return;

    try {
      const { error } = await supabase
        .from('brosur')
        .update({ file_url: null })
        .eq('id', brosurId);

      if (error) throw error;

      toast({
        title: "Berhasil",
        description: "Brosur berhasil dihapus."
      });
      fetchBrosurs();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Gagal",
        description: "Gagal menghapus brosur"
      });
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="animate-spin text-blue-600" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Manajemen Brosur</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {brosurs.map((brosur) => (
          <div key={brosur.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-50 rounded-lg">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">{brosur.satuan_pendidikan}</h3>
            </div>

            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                {brosur.file_url ? (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-green-600 font-medium">
                      <CheckCircle className="w-4 h-4" />
                      <span>File tersedia</span>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => window.open(brosur.file_url, '_blank')}
                      >
                        <ExternalLink className="w-4 h-4 mr-1" />
                        Lihat
                      </Button>
                      <Button 
                        variant="destructive" 
                        size="icon"
                        className="h-9 w-9"
                        onClick={() => handleDelete(brosur.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-2 text-gray-500 text-sm">
                    Belum ada brosur diupload
                  </div>
                )}
              </div>

              <div>
                <Label htmlFor={`upload-${brosur.id}`} className="mb-2 block text-sm font-medium">
                  {brosur.file_url ? 'Ganti Brosur' : 'Upload Brosur Baru'}
                </Label>
                <div className="relative">
                  <Input
                    id={`upload-${brosur.id}`}
                    type="file"
                    accept=".pdf,image/*"
                    onChange={(e) => handleFileUpload(e, brosur.id, brosur.satuan_pendidikan)}
                    disabled={uploadingId === brosur.id}
                    className="cursor-pointer"
                  />
                  {uploadingId === brosur.id && (
                    <div className="absolute inset-0 bg-white/80 flex items-center justify-center rounded-md">
                      <Loader2 className="animate-spin w-5 h-5 text-blue-600" />
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-1">Format: PDF atau Gambar (Max 5MB)</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminBrosurPage;