import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { usePSBAdminAuth } from '@/contexts/PSBAdminAuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Lock, User, AlertCircle, ArrowLeft, Loader2 } from 'lucide-react';
import { SlideUp } from '@/components/ui/AnimationUtilities';

const PSBAdminLoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const { login, isLoading } = usePSBAdminAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await login(username, password);
      setIsSuccess(true);
      setTimeout(() => {
        navigate('/psb/admin/dashboard');
      }, 500);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4 font-poppins relative overflow-hidden">
      <div className="absolute inset-0 bg-[#0F172A] h-[40vh] rounded-b-[40px] shadow-lg z-0"></div>

      {/* Back Button */}
      <div className="absolute top-4 left-4 sm:top-8 sm:left-8 z-20">
        <Link to="/psb">
          <Button 
            variant="outline" 
            className="flex items-center gap-2 bg-white/10 hover:bg-white text-white hover:text-[#0F172A] border-white/20 backdrop-blur-md shadow-sm transition-all duration-300 hover:scale-105"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Kembali ke Home PSB</span>
          </Button>
        </Link>
      </div>

      <SlideUp className="w-full max-w-md z-10">
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-[#E2E8F0]">
          <div className="text-center mb-8">
            <motion.div 
              initial={{ scale: 0 }} 
              animate={{ scale: 1 }} 
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="w-16 h-16 bg-[#EFF6FF] rounded-2xl flex items-center justify-center mx-auto mb-4 border border-[#3B82F6]/20 shadow-inner"
            >
              <Lock className="w-8 h-8 text-[#3B82F6]" />
            </motion.div>
            <h1 className="text-2xl font-bold text-[#0F172A]">Admin Dashboard PSB</h1>
            <p className="text-[#64748B] text-sm mt-2 font-medium">Masuk untuk mengelola pendaftaran</p>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-[#FEF2F2] text-[#EF4444] p-3 rounded-lg text-sm mb-6 flex items-center border border-[#FECACA] font-semibold"
              >
                <AlertCircle className="w-5 h-5 mr-2" />
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2 relative">
              <Label htmlFor="username" className="text-[#1E293B] font-bold">Username</Label>
              <div className="relative group">
                <User className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8] group-focus-within:text-[#3B82F6] transition-colors z-10" />
                <Input
                  id="username"
                  type="text"
                  className="pl-12 h-12 rounded-xl focus:border-[#3B82F6]"
                  placeholder="Masukkan username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2 relative">
              <Label htmlFor="password" className="text-[#1E293B] font-bold">Password</Label>
              <div className="relative group">
                <Lock className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8] group-focus-within:text-[#3B82F6] transition-colors z-10" />
                <Input
                  id="password"
                  type="password"
                  className="pl-12 h-12 rounded-xl focus:border-[#3B82F6]"
                  placeholder="Masukkan password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button 
                type="submit" 
                className="w-full bg-[#3B82F6] hover:bg-[#1E40AF] h-12 text-lg font-bold shadow-lg rounded-xl transition-all"
                disabled={isLoading}
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Masuk'}
              </Button>
            </motion.div>
          </form>
        </div>
      </SlideUp>
    </div>
  );
};

export default PSBAdminLoginPage;