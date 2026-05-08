import React from 'react';
import ModernHeader from '@/components/ModernHeader';
import PSBHeader from '@/components/PSBHeader';

const HeaderDemo = () => {
  return (
    <div className="min-h-[200vh] bg-slate-50 dark:bg-[#0F172A] pt-32 px-4 space-y-24">
      <div className="max-w-4xl mx-auto space-y-8 relative z-0">
        <h1 className="text-4xl font-bold text-slate-900 dark:text-white">Header Glassmorphism Demo</h1>
        <p className="text-slate-600 dark:text-slate-300">Scroll down to see the sticky effect and background blur.</p>
        
        <div className="p-8 bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700">
          <h2 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">Main Website Header Layout</h2>
          <p className="mb-4 text-slate-600 dark:text-slate-400">This is how the main header looks (currently active at the top of the page if you are running this in the app).</p>
          <div className="relative border border-slate-300 dark:border-slate-600 rounded-xl overflow-hidden h-[300px] bg-[url('https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=2070')] bg-cover bg-center">
            <ModernHeader 
              brandName="Al-Hamid" 
              menuItems={[{name:'Home', path:'/'}, {name:'About', path:'/about'}]} 
              ctaButton={{text: 'Contact', path:'/contact'}}
            />
            <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
              <span className="text-white text-xl font-bold">Simulated Content Area</span>
            </div>
          </div>
        </div>

        <div className="p-8 bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700">
          <h2 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">PSB Variant</h2>
          <div className="relative border border-slate-300 dark:border-slate-600 rounded-xl overflow-hidden h-[300px] bg-slate-100 dark:bg-slate-900">
            <PSBHeader />
            <div className="absolute inset-0 pt-24 px-8">
               <p className="text-slate-500">PSB Header is mounted above. Notice the different CTA and menu items.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeaderDemo;