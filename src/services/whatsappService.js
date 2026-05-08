import { supabase } from '@/lib/customSupabaseClient';

/**
 * Format Indonesian phone number to international format (62...)
 */
export const formatPhoneNumber = (phoneNumber) => {
  if (!phoneNumber) return '';
  let cleaned = phoneNumber.replace(/\D/g, '');
  if (cleaned.startsWith('0')) {
    cleaned = '62' + cleaned.substring(1);
  }
  return cleaned;
};

/**
 * Replace all {variable} and {{variable}} placeholders with actual values from data object
 * Support for comprehensive variables
 */
export const replaceTemplateVariables = (template, variables) => {
  if (!template || !variables) return template || '';
  let result = template;
  
  // Comprehensive mapping of variables from DB columns to template placeholders
  const varMap = {
    no_pendaftaran: variables.registration_number || '-',
    nama: variables.nama_santri || '-',
    jenis_kelamin: variables.jenis_kelamin || '-',
    tanggal_lahir: variables.tanggal_lahir || '-',
    tempat_lahir: variables.tempat_lahir || '-',
    alamat: variables.alamat_lengkap || '-',
    no_hp: variables.nomor_wa_ayah || variables.nomor_wa_ibu || variables.nomor_wa_wali || variables.no_hp || '-',
    email: variables.email || '-',
    nama_ayah: variables.nama_ayah || '-',
    pekerjaan_ayah: variables.pekerjaan_ayah || '-',
    no_hp_ayah: variables.nomor_wa_ayah || '-',
    nama_ibu: variables.nama_ibu || '-',
    pekerjaan_ibu: variables.pekerjaan_ibu || '-',
    no_hp_ibu: variables.nomor_wa_ibu || '-',
    nama_wali: variables.nama_wali || '-',
    pekerjaan_wali: variables.pekerjaan_wali || '-',
    no_hp_wali: variables.nomor_wa_wali || '-',
    nama_sekolah: variables.asal_sekolah || '-',
    kelas: variables.kelas || '-',
    nilai_rata_rata: variables.nilai_rata_rata || '-',
    prestasi: variables.prestasi || '-',
    asal_pendaftaran: variables.tipe_pendaftaran || '-',
    tanggal_pendaftaran: variables.created_at ? new Date(variables.created_at).toLocaleDateString('id-ID') : '-',
    gelombang: variables.gelombang?.nama_gelombang || variables.psb_gelombang_id || '-',
    status: variables.status || 'Sedang Diproses',
    catatan: variables.catatan || '-',
    nama_pesantren: variables.nama_pesantren || 'Pondok Pesantren Al-Hamid',
    asal_sekolah: variables.asal_sekolah || '-',
    link_pendaftaran: variables.link_pendaftaran || '-'
  };

  for (const [key, value] of Object.entries(varMap)) {
    // Support {{variable}}
    const regexDouble = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
    result = result.replace(regexDouble, value);
    
    // Support {variable}
    const regexSingle = new RegExp(`\\{${key}\\}`, 'g');
    result = result.replace(regexSingle, value);
  }
  
  return result;
};

export const getMessageTemplates = async () => {
  try {
    const { data, error } = await supabase
      .from('psb_message_templates')
      .select('*')
      .eq('is_active', true)
      .order('template_name');
    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    console.error('Error fetching templates:', error);
    return { success: false, error: error.message };
  }
};

export const sendWhatsAppMessage = (phoneNumber, message) => {
  if (!phoneNumber || !message) return false;
  const formattedNumber = formatPhoneNumber(phoneNumber);
  const encodedMessage = encodeURIComponent(message);
  const url = `https://wa.me/${formattedNumber}?text=${encodedMessage}`;
  window.open(url, '_blank');
  return true;
};