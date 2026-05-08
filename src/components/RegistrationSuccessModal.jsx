import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, Download, Home, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

const RegistrationSuccessModal = ({ open, data, onClose }) => {
  const navigate = useNavigate();

  if (!open) return null;

  const handleHomeClick = () => {
    onClose();
    navigate('/');
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm font-poppins">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden"
          >
            <div className="bg-gradient-to-br from-[#10B981] to-[#059669] p-8 text-center relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
              
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
                className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg relative z-10"
              >
                <CheckCircle className="w-12 h-12 text-[#10B981]" />
              </motion.div>
              
              <h2 className="text-2xl md:text-3xl font-bold text-white relative z-10 mb-2">
                Selamat! Pendaftaran Berhasil
              </h2>
              <p className="text-emerald-100 relative z-10">
                Data pendaftaran atas nama <strong>{data?.nama_santri}</strong> telah kami terima.
              </p>
            </div>

            <div className="p-6 md:p-8 space-y-6">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-center">
                <p className="text-sm text-slate-500 font-medium mb-1">Nomor Pendaftaran Anda</p>
                <p className="text-2xl font-mono font-bold text-[#3B82F6] tracking-wider">
                  {data?.registration_number || 'PSB-XXXX-XXXXX'}
                </p>
                <p className="text-xs text-slate-400 mt-2">
                  *Simpan nomor ini untuk keperluan pengecekan status pendaftaran.
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="font-bold text-slate-800">Langkah Selanjutnya:</h3>
                <ul className="text-sm text-slate-600 space-y-2">
                  <li className="flex gap-2">
                    <div className="min-w-5 pt-0.5"><div className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold">1</div></div>
                    <span>Panitia PSB akan melakukan verifikasi data Anda dalam waktu 1x24 jam.</span>
                  </li>
                  <li className="flex gap-2">
                    <div className="min-w-5 pt-0.5"><div className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold">2</div></div>
                    <span>Lakukan pembayaran biaya pendaftaran sesuai informasi yang diberikan.</span>
                  </li>
                  <li className="flex gap-2">
                    <div className="min-w-5 pt-0.5"><div className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold">3</div></div>
                    <span>Cek status pendaftaran secara berkala melalui menu Cek Status.</span>
                  </li>
                </ul>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-slate-100">
                <Button 
                  variant="outline" 
                  className="w-full border-slate-300"
                  onClick={() => window.print()}
                >
                  <Download className="w-4 h-4 mr-2" /> Cetak Bukti
                </Button>
                <Button 
                  className="w-full bg-[#3B82F6] hover:bg-blue-700 text-white"
                  onClick={handleHomeClick}
                >
                  <Home className="w-4 h-4 mr-2" /> Kembali ke Beranda
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default RegistrationSuccessModal;