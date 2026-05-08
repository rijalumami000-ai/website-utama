import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { usePSBAdminAuth } from '@/contexts/PSBAdminAuthContext';

const ProtectedPSBAdminRoute = () => {
  const { isAuthenticated, isLoading } = usePSBAdminAuth();

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/psb/admin/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedPSBAdminRoute;