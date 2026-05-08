import React from 'react';
import { Outlet } from 'react-router-dom';
import PSBModernNavbar from './PSBModernNavbar';
import PSBBottomNavigation from './PSBBottomNavigation';

const PSBLayout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0F172A] font-poppins transition-colors duration-300">
      <PSBModernNavbar />
      <main className="flex-grow pt-[100px] pb-24 md:pb-0 relative z-10">
        <Outlet />
      </main>
      <PSBBottomNavigation />
    </div>
  );
};

export default PSBLayout;