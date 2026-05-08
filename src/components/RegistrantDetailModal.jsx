import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, Hash, Calendar, MapPin, BookOpen, Clock, Activity, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

const RegistrantDetailModal = ({ isOpen, onClose, registrant }) => {
  if (!isOpen || !registrant) return null;

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const StatusBadge = ({ status }) => {
    if (status === 'Diterima') return <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700 border border-emerald-200 shadow-sm flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5"/> Diterima</span>;
    if (status === 'Tidak Diterima') return <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-700 border border-rose-200 shadow-sm flex items-center gap-1.5"><XCircle className="w-3.5 h-3.5"/> Ditolak</span>;
    return <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-700 border border-amber-200 shadow-sm flex items-center gap-1.5"><Clock className="w-3.5 h-3.5"/> Sedang Diproses</span>;
  };

  const DetailRow = ({ icon: Icon, label, value }) => (
    <div className="flex items-start gap-3 p-3 bg-slate-50/50 rounded-xl border border-slate-100">
      <div className="p-2 bg-white rounded-lg shadow-sm border border-slate-200 shrink-0">
        <Icon className="w-4 h-4 text-blue-600" />
      </div>
      <div>
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-0.5">{label}</p>
        <p className="text-sm font-medium text-slate-800">{value || '-'}</p>
      </div>
    </div>
  );

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
          onClick={onClose}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl relative z-10 flex flex-col max-h-[90vh]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-blue-100 text-blue-600 rounded-xl">
                <User className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900 tracking-tight">Detail Pendaftar</h2>
                <p className="text-sm font-medium text-slate-500">Informasi lengkap data santri</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto custom-scrollbar">
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Nama Lengkap</p>
                <h3 className="text-2xl font-extrabold text-slate-900">{registrant.nama_santri}</h3>
              </div>
              <div>
                <StatusBadge status={registrant.status} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <DetailRow icon={Hash} label="Nomor Registrasi" value={registrant.registration_number || 'NO-REG-PENDING'} />
              <DetailRow icon={Activity} label="Jenis Kelamin" value={registrant.jenis_kelamin} />
              <DetailRow icon={Calendar} label="Tempat, Tanggal Lahir" value={`${registrant.tempat_lahir}, ${formatDate(registrant.tanggal_lahir)}`} />
              <DetailRow icon={BookOpen} label="Jenjang Pendidikan" value={registrant.jenjang_pendidikan} />
              <div className="md:col-span-2">
                <DetailRow icon={BookOpen} label="Asal Sekolah" value={registrant.asal_sekolah} />
              </div>
              <div className="md:col-span-2">
                <DetailRow icon={MapPin} label="Alamat Lengkap" value={registrant.alamat_lengkap} />
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-slate-100 bg-slate-50/50 rounded-b-3xl flex justify-end">
            <Button onClick={onClose} variant="outline" className="min-w-[120px] rounded-full font-semibold">
              Tutup
            </Button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default RegistrantDetailModal;