import { useState, useCallback } from 'react';
import { supabase } from '@/lib/customSupabaseClient';

export const useRegistrationSubmit = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const generateNumber = async () => {
    try {
      const year = new Date().getFullYear();
      const prefix = `PSB-${year}-`;

      const { data, error: fetchError } = await supabase
        .from('registrations')
        .select('registration_number')
        .like('registration_number', `${prefix}%`)
        .order('registration_number', { ascending: false })
        .limit(1);

      if (fetchError) throw fetchError;

      let nextNum = 1;
      if (data && data.length > 0) {
        const lastNumber = data[0].registration_number;
        const lastSequence = parseInt(lastNumber.split('-')[2], 10);
        if (!isNaN(lastSequence)) {
          nextNum = lastSequence + 1;
        }
      }

      return `${prefix}${nextNum.toString().padStart(5, '0')}`;
    } catch (err) {
      console.error('[useRegistrationSubmit] Error generating registration number:', err);
      throw new Error('Gagal membuat nomor pendaftaran. Silakan coba lagi.');
    }
  };

  const formatPhoneNumber = (phone) => {
    if (!phone || typeof phone !== 'string') return null;
    let cleaned = phone.replace(/\D/g, '');
    if (cleaned.startsWith('0')) {
      cleaned = '62' + cleaned.substring(1);
    }
    return cleaned ? `+${cleaned}` : null;
  };

  const processFormData = (formData, tipePendaftaran) => {
    console.log(`[useRegistrationSubmit] Raw form data for ${tipePendaftaran}:`, formData);
    
    const processedData = { ...formData, tipe_pendaftaran: tipePendaftaran };

    // Format phone numbers safely
    processedData.nomor_wa_ayah = formatPhoneNumber(processedData.nomor_wa_ayah);
    processedData.nomor_wa_ibu = formatPhoneNumber(processedData.nomor_wa_ibu);
    processedData.nomor_wa_wali = formatPhoneNumber(processedData.nomor_wa_wali);

    if (processedData.riwayat_pondok === 'Belum pernah') {
      processedData.nama_pondok = null;
      processedData.alamat_pondok = null;
    }

    // Convert empty strings to null for optional parent/guardian fields to keep DB clean
    const optionalFields = ['nama_ayah', 'pekerjaan_ayah', 'nomor_wa_ayah', 'nama_ibu', 'pekerjaan_ibu', 'nomor_wa_ibu', 'nama_wali', 'pekerjaan_wali', 'nomor_wa_wali'];
    optionalFields.forEach(field => {
      if (processedData[field] === '') {
        processedData[field] = null;
      }
    });

    // Set initial status based on registration type
    if (!processedData.status) {
      processedData.status = tipePendaftaran === 'Online' ? 'Sedang Diproses' : 'Diterima';
    }

    return processedData;
  };

  const submitRegistration = async (formData, tipePendaftaran) => {
    setLoading(true);
    setError(null);
    try {
      console.log(`[useRegistrationSubmit] Starting submission for ${tipePendaftaran}...`);
      
      const regNumber = await generateNumber();
      console.log(`[useRegistrationSubmit] Generated Registration Number: ${regNumber}`);

      const insertData = processFormData(formData, tipePendaftaran);
      insertData.registration_number = regNumber;

      console.log('[useRegistrationSubmit] Final Payload to Supabase:', insertData);

      const { data, error: insertError } = await supabase
        .from('registrations')
        .insert([insertData])
        .select()
        .single();

      if (insertError) {
        console.error('[useRegistrationSubmit] Supabase Insert Error:', insertError);
        throw new Error(insertError.message || 'Gagal menyimpan data ke database.');
      }

      console.log('[useRegistrationSubmit] Submission successful, Received Data:', data);
      return data;
    } catch (err) {
      console.error('[useRegistrationSubmit] Submission failed:', err);
      setError(err.message || 'Terjadi kesalahan sistem.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const submitOnlineRegistration = useCallback((formData) => submitRegistration(formData, 'Online'), []);
  const submitOfflineRegistration = useCallback((formData) => submitRegistration(formData, 'Offline'), []);

  return { submitOnlineRegistration, submitOfflineRegistration, loading, error, setError };
};