import { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';

export const useMetadataSync = () => {
  const [metadata, setMetadata] = useState({
    brand_name: 'Pondok Pesantren Al-Hamid',
    brand_logo: '/favicon-32x32.png',
    sharing_title: 'Pondok Pesantren Al-Hamid Cintamulya',
    sharing_description: 'Pendidikan Islam Berkualitas',
    sharing_image_url: 'https://alhamid.com/og-image.jpg'
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('branding_settings')
          .select('*')
          .order('created_at', { ascending: true })
          .limit(1)
          .single();

        if (error && error.code !== 'PGRST116') {
          throw error;
        }

        if (data) {
          const sharing = data.sharing_metadata || {};
          setMetadata({
            brand_name: data.brand_name || 'Pondok Pesantren Al-Hamid',
            brand_logo: data.brand_logo || '/favicon-32x32.png',
            sharing_title: sharing.sharing_title || 'Pondok Pesantren Al-Hamid Cintamulya',
            sharing_description: sharing.sharing_description || 'Pendidikan Islam Berkualitas',
            sharing_image_url: sharing.sharing_image_url || 'https://alhamid.com/og-image.jpg'
          });
        }
      } catch (err) {
        console.error('Error fetching metadata:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMetadata();
  }, []);

  return { metadata, loading, error };
};