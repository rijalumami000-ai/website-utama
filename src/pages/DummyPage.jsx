import React from 'react';
import { HelpCircle } from 'lucide-react';

const DummyPage = () => {
  return (
    <div className="container mx-auto px-4 py-12 flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-6">
        <HelpCircle className="w-10 h-10 text-gray-400" />
      </div>
      <h1 className="text-3xl font-bold text-gray-900 mb-4">Halaman Dummy</h1>
      <p className="text-gray-600 max-w-md">
        Ini adalah halaman placeholder untuk menu "Dummy". Anda dapat menggantinya dengan konten yang sebenarnya nanti.
      </p>
    </div>
  );
};

export default DummyPage;