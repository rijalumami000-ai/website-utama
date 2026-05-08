import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { ChevronRight, Home } from 'lucide-react';
import RegistrationFormMultiStep from '@/components/RegistrationFormMultiStep';
import RegistrationSuccessModal from '@/components/RegistrationSuccessModal';
import { trackEvent } from '@/utils/analyticsTracker';
import { submitRegistration } from '@/services/psbService';
import { useToast } from '@/components/ui/use-toast';
import PSBBottomNavigation from '@/components/PSBBottomNavigation';

const RegistrationPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successModal, setSuccessModal] = useState({ open: false, data: null });

  useEffect(() => {
    trackEvent('page_view', 'Registration', 'Registration Form Start');
  }, []);

  const handleRegistrationSubmit = async (formData) => {
    setIsSubmitting(true);
    try {
      const response = await submitRegistration(formData);
      
      if (response.success) {
        trackEvent('registration_complete', 'Conversion', 'Successful Registration');
        const regData = response.data?.[0];
        setSuccessModal({ open: true, data: regData });
      } else {
        throw new Error(response.error || "Gagal mengirim pendaftaran");
      }
    } catch (error) {
      toast({ 
        variant: "destructive", 
        title: "Pendaftaran Gagal", 
        description: error.message || "Terjadi kesalahan sistem, silakan coba lagi." 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="pt-8 pb-24 md:pb-8 px-4 font-poppins bg-[#F8FAFC] min-h-screen relative z-10">
      <Helmet>
        <title>Formulir Pendaftaran - PSB Al-Hamid</title>
      </Helmet>
      
      <div className="container mx-auto max-w-4xl">
        <nav className="flex mb-6 text-sm text-[#64748B]">
          <Link to="/psb" className="hover:text-[#3B82F6] flex items-center transition-colors">
            <Home className="w-4 h-4 mr-1" /> Beranda
          </Link>
          <ChevronRight className="w-4 h-4 mx-2 mt-0.5" />
          <span className="text-[#1E293B] font-medium">Pendaftaran Online</span>
        </nav>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#0F172A] mb-2">Formulir Pendaftaran Santri Baru</h1>
          <p className="text-[#64748B]">Silakan lengkapi data di bawah ini dengan benar dan valid sesuai dokumen resmi.</p>
        </div>

        <RegistrationFormMultiStep 
          isOffline={false} 
          onSubmit={handleRegistrationSubmit}
          isSubmitting={isSubmitting}
        />
      </div>

      <RegistrationSuccessModal 
        open={successModal.open} 
        data={successModal.data} 
        onClose={() => setSuccessModal({ open: false, data: null })} 
      />

      <PSBBottomNavigation />
    </div>
  );
};

export default RegistrationPage;