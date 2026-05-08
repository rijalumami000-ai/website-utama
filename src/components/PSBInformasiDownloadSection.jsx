import React, { useState, useEffect } from 'react';
import { FileText, Download } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import { SlideUp } from '@/components/ui/AnimationUtilities';
import { Button } from '@/components/ui/button';

const PSBInformasiDownloadSection = () => {
  const [brosur, setBrosur] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBrosur = async () => {
      try {
        const { data, error } = await supabase
          .from('psb_brosur')
          .select('*')
          .order('urutan', { ascending: true });
        
        if (error) throw error;
        if (data) setBrosur(data);
      } catch (err) {
        console.error('Error fetching brosur:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBrosur();
  }, []);

  if (loading) return null;
  if (brosur.length === 0) return null;

  return (
    <div className="py-16 bg-white w-full">
      <div className="max-w-5xl mx-auto px-4">
        <SlideUp className="text-center mb-10">
          <h2 className="text-3xl font-bold text-[#0F172A] mb-3">Unduhan Brosur & Berkas</h2>
          <p className="text-[#64748B]">Silakan unduh brosur dan berkas persyaratan pendaftaran di bawah ini.</p>
        </SlideUp>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {brosur.map((item, idx) => (
            <SlideUp key={item.id} delay={idx * 0.1} className="bg-[#F8FAFC] border border-[#E2E8F0] p-6 rounded-xl hover:scale-105 hover:shadow-lg transition-all duration-300 flex flex-col h-full">
              <div className="w-12 h-12 bg-[#EFF6FF] rounded-lg flex items-center justify-center mb-4 border border-[#BFDBFE]">
                <FileText className="w-6 h-6 text-[#3B82F6]" />
              </div>
              <h3 className="text-lg font-bold text-[#1E293B] mb-2">{item.nama_brosur}</h3>
              <p className="text-sm text-[#64748B] mb-6 flex-grow">{item.deskripsi}</p>
              <a href={item.link_download} target="_blank" rel="noopener noreferrer" className="mt-auto">
                <Button className="w-full bg-[#3B82F6] hover:bg-[#1E40AF] text-white flex items-center justify-center gap-2">
                  <Download className="w-4 h-4" /> Download
                </Button>
              </a>
            </SlideUp>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PSBInformasiDownloadSection;