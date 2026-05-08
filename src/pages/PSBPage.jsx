import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { ChevronRight, Home } from 'lucide-react';
import RegistrationFormMultiStep from '@/components/RegistrationFormMultiStep';
import RegistrationSuccessModal from '@/components/RegistrationSuccessModal';
import { submitRegistration } from '@/services/psbService';
import { useToast } from '@/components/ui/use-toast';
import { trackEvent } from '@/utils/analyticsTracker';

const PSBPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successModal, setSuccessModal] = useState({ open: false, data: null });

  useEffect(() => {
    trackEvent('page_view', 'PSB', 'PSB Form Page View');
  }, []);

  const handleRegistrationSubmit = async (formData) => {
    setIsSubmitting(true);
    try {
      const response = await submitRegistration(formData);
      
      if (response.success) {
        trackEvent('registration_complete', 'Conversion', 'Successful Registration from PSB Page');
        const regData = response.data?.[0];
        setSuccessModal({ open: true, data: regData });
      } else {
        throw new Error(response.error || "Gagal mengirim data pendaftaran");
      }
    } catch (error) {
      toast({ 
        variant: "destructive", 
        title: "Gagal Menyimpan", 
        description: error.message || "Telah terjadi kesalahan pada sistem, mohon coba kembali." 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="py-12 px-4 font-poppins bg-[#F8FAFC] min-h-screen">
      <Helmet>
        <title>Penerimaan Santri Baru - Pendaftaran</title>
      </Helmet>
      
      <div className="container mx-auto max-w-4xl">
        <nav className="flex mb-8 text-sm text-[#64748B]">
          <Link to="/" className="hover:text-[#3B82F6] flex items-center transition-colors">
            <Home className="w-4 h-4 mr-1" /> Home
          </Link>
          <ChevronRight className="w-4 h-4 mx-2 mt-0.5" />
          <Link to="/psb" className="hover:text-[#3B82F6] flex items-center transition-colors">
            PSB
          </Link>
          <ChevronRight className="w-4 h-4 mx-2 mt-0.5" />
          <span className="text-[#1E293B] font-medium">Pendaftaran</span>
        </nav>

        <div className="mb-10 text-center">
          <h1 className="text-3xl md:text-4xl font-bold text-[#0F172A] mb-3">Pendaftaran Santri Baru</h1>
          <p className="text-[#64748B] max-w-2xl mx-auto">
            Mari bergabung bersama kami. Pastikan untuk mengisi setiap kolom dengan data yang akurat dan sesuai dengan dokumen resmi Anda.
          </p>
        </div>

        <RegistrationFormMultiStep 
          onSubmit={handleRegistrationSubmit} 
          isSubmitting={isSubmitting} 
          isOffline={false}
        />
      </div>

      <RegistrationSuccessModal 
        open={successModal.open} 
        data={successModal.data} 
        onClose={() => setSuccessModal({ open: false, data: null })} 
      />
    </div>
  );
};

export default PSBPage;