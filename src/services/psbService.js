import { supabase } from '@/lib/customSupabaseClient';

export const getActiveGelombang = async () => {
  try {
    const { data, error } = await supabase
      .from('psb_gelombang')
      .select('id, nama_gelombang')
      .eq('is_active', true)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    console.error('[psbService] Error fetching active gelombang:', error);
    return { success: false, error: error.message };
  }
};

export const updateRegistrantStatus = async (registrantId, newStatus) => {
  try {
    if (!registrantId) throw new Error("ID Pendaftar tidak valid");
    
    const validStatuses = ['Sedang Diproses', 'Diterima', 'Tidak Diterima', 'pending', 'accepted', 'rejected'];
    if (!validStatuses.includes(newStatus)) {
      throw new Error("Status tidak valid");
    }

    let mappedStatus = newStatus;
    if (newStatus === 'pending') mappedStatus = 'Sedang Diproses';
    if (newStatus === 'accepted') mappedStatus = 'Diterima';
    if (newStatus === 'rejected') mappedStatus = 'Tidak Diterima';

    const { data, error } = await supabase
      .from('registrations')
      .update({ status: mappedStatus, updated_at: new Date().toISOString() })
      .eq('id', registrantId)
      .select();

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    console.error('[psbService] Error updating registrant status:', error);
    return { success: false, error: error.message };
  }
};

export const generateRegistrationNumber = async () => {
  console.log('[psbService] === Starting generateRegistrationNumber ===');
  try {
    const currentYear = new Date().getFullYear();
    const prefix = `PSB-${currentYear}-`;
    
    const { data: existingRegistrations, error } = await supabase
      .from('registrations')
      .select('registration_number')
      .like('registration_number', `${prefix}%`)
      .order('registration_number', { ascending: false })
      .limit(1);

    if (error) throw error;

    let sequenceNumber = 1;
    if (existingRegistrations && existingRegistrations.length > 0 && existingRegistrations[0].registration_number) {
      const lastRegNumber = existingRegistrations[0].registration_number;
      const parts = lastRegNumber.split('-');
      if (parts.length === 3) {
        const lastSequence = parseInt(parts[2], 10);
        if (!isNaN(lastSequence)) {
           sequenceNumber = lastSequence + 1;
        }
      }
    }

    return `${prefix}${String(sequenceNumber).padStart(5, '0')}`;
  } catch (error) {
    console.error('[psbService] === Error in generateRegistrationNumber ===:', error);
    throw new Error('Gagal generate nomor pendaftaran: ' + error.message);
  }
};

export const submitRegistration = async (data) => {
  try {
    if (!data.nama_santri) throw new Error("Nama Santri wajib diisi.");
    if (!data.nik) throw new Error("NIK wajib diisi.");
    if (!data.psb_gelombang_id) throw new Error("Gelombang pendaftaran wajib dipilih.");

    let retries = 3;

    while (retries > 0) {
      try {
        const registrationNumber = await generateRegistrationNumber();

        const payload = {
          registration_number: registrationNumber,
          nama_santri: data.nama_santri,
          nik: data.nik,
          jenis_kelamin: data.jenis_kelamin,
          tempat_lahir: data.tempat_lahir,
          tanggal_lahir: data.tanggal_lahir,
          asal_sekolah: data.asal_sekolah,
          alamat_lengkap: data.alamat_lengkap,
          jenjang_pendidikan: data.jenjang_pendidikan,
          riwayat_pondok: data.riwayat_pondok,
          nama_pondok: data.nama_pondok || null,
          alamat_pondok: data.alamat_pondok || null,
          nama_ayah: data.nama_ayah || null,
          pekerjaan_ayah: data.pekerjaan_ayah || null,
          nomor_wa_ayah: data.nomor_wa_ayah || null,
          nama_ibu: data.nama_ibu || null,
          pekerjaan_ibu: data.pekerjaan_ibu || null,
          nomor_wa_ibu: data.nomor_wa_ibu || null,
          nama_wali: data.nama_wali || null,
          pekerjaan_wali: data.pekerjaan_wali || null,
          nomor_wa_wali: data.nomor_wa_wali || null,
          psb_gelombang_id: data.psb_gelombang_id,
          catatan: data.catatan || null,
          status: data.status || 'Sedang Diproses',
          tipe_pendaftaran: data.tipe_pendaftaran || 'Online'
        };

        const { data: result, error } = await supabase.from('registrations').insert([payload]).select();
        
        if (error) {
          if (error.code === '23505' || error.message?.includes('unique constraint')) {
            retries--;
            if (retries > 0) {
              await new Promise(res => setTimeout(res, Math.random() * 1000 + 500));
              continue; 
            }
          }
          throw error; 
        }

        return { success: true, data: result };
      } catch (err) {
        if (err.code === '23505' || err.message?.includes('unique constraint')) {
          retries--;
          if (retries > 0) {
            await new Promise(res => setTimeout(res, Math.random() * 1000 + 500));
            continue;
          }
        }
        throw err; 
      }
    }
    throw new Error("Terjadi antrean pendaftaran. Silakan coba submit sekali lagi.");
  } catch (error) {
    return { success: false, error: error.message || "Terjadi kesalahan sistem saat menyimpan pendaftaran." };
  }
};

export const createOfflineRegistrant = async (data) => {
  try {
    if (!data.nama_santri) throw new Error("Nama Santri wajib diisi.");
    if (!data.nik) throw new Error("NIK wajib diisi.");
    if (!data.psb_gelombang_id) throw new Error("Gelombang pendaftaran wajib dipilih.");

    let retries = 3;

    while (retries > 0) {
      try {
        const registrationNumber = await generateRegistrationNumber();

        const payload = {
          ...data,
          registration_number: registrationNumber,
          status: data.status || 'Sedang Diproses',
          tipe_pendaftaran: 'Offline'
        };

        const { data: result, error } = await supabase.from('registrations').insert([payload]).select();
        
        if (error) {
          if (error.code === '23505' || error.message?.includes('unique constraint')) {
            retries--;
            if (retries > 0) {
              await new Promise(res => setTimeout(res, Math.random() * 1000 + 500));
              continue;
            }
          }
          throw error;
        }

        return { success: true, data: result };
      } catch (err) {
        if (err.code === '23505' || err.message?.includes('unique constraint')) {
          retries--;
          if (retries > 0) {
            await new Promise(res => setTimeout(res, Math.random() * 1000 + 500));
            continue;
          }
        }
        throw err;
      }
    }
    throw new Error("Gagal menghasilkan nomor pendaftaran unik. Sistem sedang sibuk, silakan coba lagi.");
  } catch (error) {
    return { success: false, error: error.message || "Terjadi kesalahan sistem saat menyimpan pendaftaran offline." };
  }
};

export const updateOnlineRegistrant = async (registrantId, data) => {
  try {
    if (!registrantId) throw new Error("ID Pendaftar tidak ditemukan.");
    const updatePayload = { ...data, updated_at: new Date().toISOString() };
    
    // Remove fields that should not be updated or are joined relations
    delete updatePayload.registration_number; 
    delete updatePayload.gelombang; // Resolves 'Could not find gelombang column' error
    delete updatePayload.id;
    delete updatePayload.created_at;

    const { data: result, error } = await supabase.from('registrations').update(updatePayload).eq('id', registrantId).select();
    if (error) throw error;
    return { success: true, data: result };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const updateOfflineRegistrant = async (registrantId, data) => {
  try {
    if (!registrantId) throw new Error("ID Pendaftar tidak ditemukan.");
    const updatePayload = { ...data, updated_at: new Date().toISOString() };
    
    // Remove fields that should not be updated or are joined relations
    delete updatePayload.registration_number;
    delete updatePayload.gelombang; // Resolves 'Could not find gelombang column' error
    delete updatePayload.id;
    delete updatePayload.created_at;

    const { data: result, error } = await supabase.from('registrations').update(updatePayload).eq('id', registrantId).select();
    if (error) throw error;
    return { success: true, data: result };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const deletePendaftar = async (pendaftarId, userId = 'Admin') => {
  try {
    const { data: regData, error: fetchError } = await supabase.from('registrations').select('*').eq('id', pendaftarId).single();
    if (fetchError) throw fetchError;

    const { error: insertError } = await supabase.from('riwayat_hapus').insert([{
      registration_id: regData.id,
      nama: regData.nama_santri,
      email: regData.email || '',
      no_hp: regData.nomor_wa_ayah || regData.nomor_wa_ibu || regData.nomor_wa_wali || '',
      tanggal_lahir: regData.tanggal_lahir,
      asal_pendaftaran: regData.tipe_pendaftaran || 'Online',
      deleted_by: userId,
      original_data: regData
    }]);
    if (insertError) throw insertError;

    const { error: updateError } = await supabase.from('registrations').update({ is_deleted: true, deleted_at: new Date().toISOString(), deleted_by: userId }).eq('id', pendaftarId);
    if (updateError) throw updateError;

    return { success: true, message: 'Data berhasil dipindahkan ke riwayat hapus.' };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const restorePendaftar = async (riwayatHapusId) => {
  try {
    const { data: historyData, error: fetchError } = await supabase.from('riwayat_hapus').select('*').eq('id', riwayatHapusId).single();
    if (fetchError) throw fetchError;

    const { error: updateError } = await supabase.from('registrations').update({ is_deleted: false, deleted_at: null, deleted_by: null }).eq('id', historyData.registration_id);
    if (updateError) throw updateError;

    const { error: deleteError } = await supabase.from('riwayat_hapus').delete().eq('id', riwayatHapusId);
    if (deleteError) throw deleteError;

    return { success: true, message: 'Data berhasil dipulihkan.' };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const permanentlyDeletePendaftar = async (riwayatHapusId) => {
  try {
    const { data: historyData, error: fetchError } = await supabase.from('riwayat_hapus').select('registration_id').eq('id', riwayatHapusId).single();
    if (fetchError) throw fetchError;

    if (historyData.registration_id) {
      await supabase.from('registrations').delete().eq('id', historyData.registration_id);
    }
    const { error: deleteHistoryError } = await supabase.from('riwayat_hapus').delete().eq('id', riwayatHapusId);
    if (deleteHistoryError) throw deleteHistoryError;

    return { success: true, message: 'Data berhasil dihapus permanen.' };
  } catch (error) {
    return { success: false, error: error.message };
  }
};