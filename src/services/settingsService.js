import { supabase } from '@/lib/customSupabaseClient';

export const getBrandingSettings = async () => {
  try {
    const { data, error } = await supabase
      .from('branding_settings')
      .select('*')
      .order('created_at', { ascending: true })
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error('Error fetching branding settings:', error);
      return null;
    }
    
    return data;
  } catch (error) {
    console.error('Error in getBrandingSettings:', error);
    return null;
  }
};

export const updateBrandingSettings = async (id, brandName, brandLogo, sharingMetadata) => {
  try {
    const payload = {
      brand_name: brandName,
      brand_logo: brandLogo,
      sharing_metadata: sharingMetadata,
      updated_at: new Date().toISOString()
    };

    if (id) {
      const { data, error } = await supabase
        .from('branding_settings')
        .update(payload)
        .eq('id', id)
        .select()
        .single();
        
      if (error) throw error;
      return { success: true, data };
    } else {
      const { data, error } = await supabase
        .from('branding_settings')
        .insert([payload])
        .select()
        .single();
        
      if (error) throw error;
      return { success: true, data };
    }
  } catch (error) {
    console.error('Error updating branding settings:', error);
    return { success: false, error: error.message };
  }
};