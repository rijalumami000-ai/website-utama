import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/customSupabaseClient';
import { Send, CheckCircle, MessageSquare, RefreshCcw, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { validatePhone, validateText, sanitizeInput, sanitizeHTML } from '@/utils/validation';
import { generateCSRFToken, validateCSRFToken, rotateCSRFToken } from '@/utils/csrf';
import { checkRateLimit } from '@/utils/rateLimit';
import { logValidationError, logCSRFFailure, logRateLimitViolation } from '@/utils/securityLogger';
import { trackFormSubmission } from '@/utils/analyticsTracker';

const KotakSaranPage = () => {
  const navigate = useNavigate();
  const initialState = {
    namaType: 'hamba_allah',
    namaCustom: '',
    whatsapp: '',
    saran: ''
  };
  
  const [formData, setFormData] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [csrfToken, setCsrfToken] = useState('');
  const [rateLimitInfo, setRateLimitInfo] = useState(null);
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    const { token } = generateCSRFToken();
    setCsrfToken(token);
    
    // Initial rate limit check
    const status = checkRateLimit('kotak_saran_view', 10, 60000); 
    if (!status.allowed) {
      setRateLimitInfo(status);
    }
  }, []);

  useEffect(() => {
    let timer;
    if (rateLimitInfo && !rateLimitInfo.allowed && rateLimitInfo.resetTime) {
      timer = setInterval(() => {
        const remaining = Math.max(0, Math.ceil((rateLimitInfo.resetTime - Date.now()) / 1000));
        setCountdown(remaining);
        if (remaining === 0) setRateLimitInfo(null);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [rateLimitInfo]);

  const validate = () => {
    const newErrors = {};
    if (formData.namaType === 'nama_saya' && !validateText(formData.namaCustom, 1, 255)) {
      newErrors.namaCustom = 'Nama wajib diisi dan maksimal 255 karakter';
      logValidationError('kotak_saran', 'namaCustom', newErrors.namaCustom);
    }
    
    const sanitizedSaran = sanitizeHTML(formData.saran);
    if (!validateText(sanitizedSaran, 10, 1000)) {
      newErrors.saran = 'Saran minimal 10 karakter dan maksimal 1000 karakter';
      logValidationError('kotak_saran', 'saran', newErrors.saran);
    }
    
    if (formData.whatsapp && !validatePhone(formData.whatsapp)) {
      newErrors.whatsapp = 'Format nomor WhatsApp tidak valid';
      logValidationError('kotak_saran', 'whatsapp', newErrors.whatsapp);
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const rateStatus = checkRateLimit('kotak_saran_submit', 5, 3600000); 
    if (!rateStatus.allowed) {
      setRateLimitInfo(rateStatus);
      logRateLimitViolation('/kotak-saran', 'client', 5);
      return;
    }

    if (!validateCSRFToken(csrfToken)) {
      logCSRFFailure('/kotak-saran', 'Token mismatch or expired');
      alert('Sesi Anda telah berakhir. Halaman akan dimuat ulang.');
      window.location.reload();
      return;
    }

    if (!validate()) return;
    
    setIsSubmitting(true);
    try {
      const payload = {
        nama: formData.namaType === 'hamba_allah' ? 'Hamba Allah' : sanitizeInput(formData.namaCustom),
        nama_custom: formData.namaType === 'nama_saya' ? sanitizeInput(formData.namaCustom) : null,
        whatsapp: sanitizeInput(formData.whatsapp) || null,
        saran: sanitizeHTML(formData.saran),
        status: 'baru'
      };

      const { error } = await supabase.from('kotak_saran').insert([payload]);
      
      if (error) throw error;
      
      trackFormSubmission('Kotak Saran'); // Added Tracking

      const { token } = rotateCSRFToken(csrfToken);
      setCsrfToken(token);
      setShowSuccess(true);
    } catch (err) {
      console.error(err);
      alert('Terjadi kesalahan saat mengirim saran. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData(initialState);
    setErrors({});
  };

  const isFormDisabled = isSubmitting || (rateLimitInfo && !rateLimitInfo.allowed);

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-3xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
          <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
            <MessageSquare className="w-8 h-8" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">Kotak Saran</h1>
          <p className="text-gray-600">
            Selamat datang di Kotak Saran! Kami sangat menghargai setiap masukan, kritik, dan saran Anda.
          </p>
        </motion.div>

        {rateLimitInfo && !rateLimitInfo.allowed && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3 text-red-700">
            <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-semibold">Batas Pengiriman Tercapai</p>
              <p className="text-sm mt-1">Silakan coba lagi dalam {Math.floor(countdown / 60)} menit {countdown % 60} detik.</p>
            </div>
          </div>
        )}

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 md:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <input type="hidden" name="csrf_token" value={csrfToken} />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-gray-800">Nama Pengirim <span className="text-red-500">*</span></label>
                <select 
                  value={formData.namaType}
                  onChange={(e) => setFormData({...formData, namaType: e.target.value})}
                  disabled={isFormDisabled}
                  className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 transition-shadow text-gray-900 disabled:bg-gray-100"
                >
                  <option value="hamba_allah">Hamba Allah (Anonim)</option>
                  <option value="nama_saya">Gunakan Nama Saya</option>
                </select>
              </div>

              <AnimatePresence>
                {formData.namaType === 'nama_saya' && (
                  <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="space-y-3">
                    <label className="block text-sm font-semibold text-gray-800">Nama Lengkap <span className="text-red-500">*</span></label>
                    <Input 
                      placeholder="Masukkan nama lengkap Anda..."
                      value={formData.namaCustom}
                      disabled={isFormDisabled}
                      onChange={e => setFormData({...formData, namaCustom: e.target.value})}
                      className={`rounded-lg text-gray-900 disabled:bg-gray-100 ${errors.namaCustom ? 'border-red-500 focus-visible:ring-red-500' : ''}`}
                    />
                    {errors.namaCustom && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {errors.namaCustom}</p>}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-2">No. WhatsApp <span className="text-gray-400 font-normal">(Opsional)</span></label>
              <Input 
                placeholder="Contoh: 081234567890"
                value={formData.whatsapp}
                disabled={isFormDisabled}
                onChange={e => setFormData({...formData, whatsapp: e.target.value})}
                className={`rounded-lg text-gray-900 disabled:bg-gray-100 ${errors.whatsapp ? 'border-red-500 focus-visible:ring-red-500' : ''}`}
              />
              {errors.whatsapp && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {errors.whatsapp}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-2">Kritik & Saran <span className="text-red-500">*</span></label>
              <div className="relative">
                <Textarea 
                  placeholder="Tuliskan saran, kritik, atau masukan Anda di sini..."
                  value={formData.saran}
                  disabled={isFormDisabled}
                  onChange={e => {
                    if (e.target.value.length <= 1000) {
                      setFormData({...formData, saran: e.target.value});
                    }
                  }}
                  className={`min-h-[150px] resize-y rounded-lg text-gray-900 disabled:bg-gray-100 ${errors.saran ? 'border-red-500 focus-visible:ring-red-500' : ''}`}
                />
                <div className={`absolute bottom-3 right-3 text-xs font-medium ${formData.saran.length >= 1000 ? 'text-red-500' : 'text-gray-400'}`}>
                  {formData.saran.length}/1000
                </div>
              </div>
              {errors.saran && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {errors.saran}</p>}
            </div>

            <div className="pt-6 border-t border-gray-100 flex flex-col sm:flex-row gap-3">
              <Button type="button" variant="outline" onClick={handleReset} disabled={isFormDisabled} className="w-full sm:w-1/3 h-12 text-base font-medium rounded-lg text-gray-700">
                <RefreshCcw className="w-4 h-4 mr-2" /> Reset
              </Button>
              <Button type="submit" disabled={isFormDisabled} className="w-full sm:w-2/3 h-12 text-base font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-md hover:shadow-lg transition-all">
                {isSubmitting ? <span>Mengirim...</span> : <span className="flex items-center gap-2"><Send className="w-5 h-5" /> Kirim Saran</span>}
              </Button>
            </div>
          </form>
        </motion.div>

        <AnimatePresence>
          {showSuccess && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[999] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white rounded-xl shadow-2xl max-w-md w-full p-8 text-center">
                <div className="flex justify-center mb-6">
                  <CheckCircle className="w-16 h-16 text-green-500" strokeWidth={2.5} />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Terima Kasih!</h2>
                <p className="text-gray-600 mb-8">Terima kasih atas saran Anda! Kami akan mempertimbangkan masukan Anda.</p>
                <Button onClick={() => navigate('/')} className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 rounded-lg">Kembali ke Home</Button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default KotakSaranPage;