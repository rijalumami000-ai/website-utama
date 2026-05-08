import { useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';

export const useImageUpload = () => {
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  const uploadImage = async (file, path = 'uploads') => {
    if (!file) return null;

    try {
      setUploading(true);
      
      // Validation
      if (file.size > 5 * 1024 * 1024) {
        throw new Error('Ukuran file maksimal 5MB');
      }
      
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2)}_${Date.now()}.${fileExt}`;
      const filePath = `${path}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('pesantren-images')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('pesantren-images')
        .getPublicUrl(filePath);

      return data.publicUrl;
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Gagal mengupload gambar',
        description: error.message
      });
      return null;
    } finally {
      setUploading(false);
    }
  };

  const uploadMultipleImages = async (files, path = 'uploads') => {
    const urls = [];
    for (const file of files) {
      const url = await uploadImage(file, path);
      if (url) urls.push(url);
    }
    return urls;
  };

  return { uploadImage, uploadMultipleImages, uploading };
};