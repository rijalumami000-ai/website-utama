import React, { useState, useEffect } from 'react';
import { Phone, MessageCircle } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import { SlideUp } from '@/components/ui/AnimationUtilities';
import { Button } from '@/components/ui/button';

const PSBInformasiContactSection = () => {
  const [kontak, setKontak] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchKontak = async () => {
      try {
        const { data, error } = await supabase
          .from('psb_kontak')
          .select('*')
          .order('urutan', { ascending: true });
        
        if (error) throw error;
        
        if (data) {
          const grouped = data.reduce((acc, curr) => {
            if (!acc[curr.lembaga]) acc[curr.lembaga] = [];
            acc[curr.lembaga].push(curr);
            return acc;
          }, {});
          setKontak(grouped);
        }
      } catch (err) {
        console.error('Error fetching kontak:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchKontak();
  }, []);

  if (loading) return null;
  if (Object.keys(kontak).length === 0) return null;

  return (
    <div className="py-16 bg-[#F8FAFC] w-full">
      <div className="max-w-5xl mx-auto px-4">
        <SlideUp className="text-center mb-10">
          <h2 className="text-3xl font-bold text-[#0F172A] mb-3">Hubungi Panitia (Contact Person)</h2>
          <p className="text-[#64748B]">Untuk informasi lebih lanjut, silakan hubungi narahubung sesuai lembaga tujuan.</p>
        </SlideUp>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Object.entries(kontak).map(([lembaga, persons], idx) => (
            <SlideUp key={lembaga} delay={idx * 0.1} className="bg-white border border-[#E2E8F0] p-6 rounded-xl hover:scale-105 hover:shadow-lg transition-all duration-300">
              <div className="flex items-center gap-3 mb-4 pb-4 border-b border-[#E2E8F0]">
                <div className="w-10 h-10 bg-[#ECFDF5] rounded-lg flex items-center justify-center text-[#10B981]">
                  <Phone className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-[#1E293B]">{lembaga}</h3>
              </div>
              
              <div className="space-y-4">
                {persons.map((person) => {
                  // Format number for WhatsApp link
                  let waNumber = person.nomor_wa.replace(/\D/g, '');
                  if (waNumber.startsWith('0')) waNumber = '62' + waNumber.substring(1);
                  
                  return (
                    <div key={person.id} className="flex flex-col gap-2">
                      <div>
                        <p className="font-semibold text-[#0F172A] text-sm">{person.nama_contact_person}</p>
                        <p className="text-xs text-[#64748B]">{person.nomor_wa}</p>
                      </div>
                      <a href={`https://wa.me/${waNumber}`} target="_blank" rel="noopener noreferrer">
                        <Button size="sm" variant="outline" className="w-full text-[#10B981] border-[#10B981] hover:bg-[#ECFDF5] hover:text-[#059669] flex items-center justify-center gap-1">
                          <MessageCircle className="w-4 h-4" /> Hubungi via WhatsApp
                        </Button>
                      </a>
                    </div>
                  );
                })}
              </div>
            </SlideUp>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PSBInformasiContactSection;