import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Lock, Home, AlertCircle, User } from 'lucide-react';
import { SlideUp } from '@/components/ui/AnimationUtilities';

const AdminLoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const { login } = useAdminAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');

    try {
      await login(username, password);
      toast({ title: "Login Berhasil", description: "Selamat datang kembali, Admin." });
      navigate('/admin/dashboard');
    } catch (error) {
      setErrorMsg(error.message);
      toast({ variant: "destructive", title: "Login Gagal", description: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden font-poppins bg-[#F8FAFC]">
      {/* Background Gradient matching PSB Admin */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0F172A] to-[#1E40AF] h-[50vh] rounded-b-[60px] shadow-2xl z-0"></div>

      {/* Back to Home Button */}
      <div className="absolute top-4 left-4 sm:top-8 sm:left-8 z-20">
        <Link to="/">
          <Button 
            variant="outline" 
            className="flex items-center gap-2 bg-white/10 hover:bg-white text-white hover:text-[#0F172A] border-white/20 backdrop-blur-md shadow-sm transition-all duration-300 hover:scale-105"
          >
            <Home className="w-4 h-4" />
            <span className="hidden sm:inline">Kembali ke Beranda</span>
          </Button>
        </Link>
      </div>

      <SlideUp className="w-full max-w-md px-4 z-10">
        <div className="bg-white rounded-2xl shadow-xl p-8 sm:p-10 border border-[#E2E8F0] relative overflow-hidden">
          {/* Decorative element */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#3B82F6] opacity-5 rounded-bl-full -mr-8 -mt-8"></div>
          
          <div className="text-center mb-8 relative z-10">
            <motion.div 
              initial={{ scale: 0 }} 
              animate={{ scale: 1 }} 
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-[#EFF6FF] mb-6 border border-[#BFDBFE] shadow-inner"
            >
              <Lock className="w-10 h-10 text-[#3B82F6]" />
            </motion.div>
            <h1 className="text-3xl font-bold text-[#0F172A]">Login Admin</h1>
            <p className="text-[#64748B] mt-2 font-medium">Masukkan kredensial Anda untuk masuk</p>
          </div>

          <AnimatePresence>
            {errorMsg && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-[#FEF2F2] text-[#EF4444] p-4 rounded-xl text-sm mb-6 flex items-start border border-[#FECACA] font-medium"
              >
                <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleLogin} className="space-y-6 relative z-10">
            <div className="space-y-2">
              <Label htmlFor="username" className="text-[#1E293B] font-bold">Username</Label>
              <div className="relative group">
                <User className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8] group-focus-within:text-[#3B82F6] transition-colors z-10" />
                <Input
                  id="username"
                  type="text"
                  placeholder="Masukkan username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="w-full pl-12 h-12 border-[#E2E8F0] focus:border-[#3B82F6] focus:ring-[#3B82F6]/20 transition-all rounded-xl"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-[#1E293B] font-bold">Password</Label>
              <div className="relative group">
                <Lock className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8] group-focus-within:text-[#3B82F6] transition-colors z-10" />
                <Input
                  id="password"
                  type="password"
                  placeholder="Masukkan password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full pl-12 h-12 border-[#E2E8F0] focus:border-[#3B82F6] focus:ring-[#3B82F6]/20 transition-all rounded-xl"
                />
              </div>
            </div>

            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button 
                type="submit" 
                className="w-full h-12 bg-[#3B82F6] hover:bg-[#1E40AF] text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all" 
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Memproses...
                  </>
                ) : (
                  'Masuk ke Dashboard'
                )}
              </Button>
            </motion.div>
          </form>
        </div>
      </SlideUp>
    </div>
  );
};

export default AdminLoginPage;