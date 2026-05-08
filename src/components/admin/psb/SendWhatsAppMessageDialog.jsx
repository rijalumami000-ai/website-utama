import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { MessageCircle, Send } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { getMessageTemplates, replaceTemplateVariables, sendWhatsAppMessage, formatPhoneNumber } from '@/services/whatsappService';

const SendWhatsAppMessageDialog = ({ open, onOpenChange, registrant }) => {
  const [templates, setTemplates] = useState([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [messagePreview, setMessagePreview] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const formattedPhone = registrant?.nomor_wa_ayah || registrant?.nomor_wa_ibu || registrant?.nomor_wa_wali || '';
  const internationalPhone = formatPhoneNumber(formattedPhone);

  useEffect(() => {
    if (open) {
      fetchTemplates();
      setSelectedTemplateId('');
      setMessagePreview('');
    }
  }, [open]);

  const fetchTemplates = async () => {
    setIsLoading(true);
    try {
      const res = await getMessageTemplates();
      if (res.success) {
        setTemplates(res.data);
      } else {
        toast({ variant: 'destructive', title: 'Error', description: 'Gagal memuat template pesan.' });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTemplateChange = (id) => {
    setSelectedTemplateId(id);
    const template = templates.find(t => t.id === id);
    
    if (template && registrant) {
      // Pass the entire registrant object merged with custom variables
      // This ensures all placeholders in replaceTemplateVariables have access to full DB data
      const vars = {
        ...registrant,
        no_hp: formattedPhone,
        link_pendaftaran: `${window.location.origin}/psb/status`,
        nama_pesantren: 'Pondok Pesantren Al-Hamid'
      };
      
      const preview = replaceTemplateVariables(template.message_template, vars);
      setMessagePreview(preview);
    }
  };

  const handleSend = () => {
    if (!internationalPhone) {
      toast({ variant: 'destructive', title: 'Gagal', description: 'Nomor WhatsApp tidak valid atau kosong.' });
      return;
    }
    if (!messagePreview) {
      toast({ variant: 'destructive', title: 'Gagal', description: 'Pesan tidak boleh kosong.' });
      return;
    }
    const success = sendWhatsAppMessage(formattedPhone, messagePreview);
    if (success) {
      toast({ title: 'Berhasil', description: 'Membuka WhatsApp untuk mengirim pesan.' });
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md font-poppins">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-green-600">
            <MessageCircle className="w-5 h-5" /> Kirim Pesan WhatsApp
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label className="text-xs text-slate-500">Nomor Tujuan</Label>
            <div className="font-mono bg-slate-50 p-2 rounded-md border border-slate-200 text-slate-800 text-sm font-medium">
              +{internationalPhone || 'Tidak ada nomor'}
            </div>
            <p className="text-xs text-slate-400">Penerima: {registrant?.nama_santri}</p>
          </div>

          <div className="space-y-2">
            <Label>Pilih Template Pesan</Label>
            <Select value={selectedTemplateId} onValueChange={handleTemplateChange} disabled={isLoading}>
              <SelectTrigger>
                <SelectValue placeholder={isLoading ? "Memuat template..." : "Pilih template..."} />
              </SelectTrigger>
              <SelectContent>
                {templates.map(tpl => (
                  <SelectItem key={tpl.id} value={tpl.id}>{tpl.template_name} ({tpl.template_type})</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Preview Pesan (Dapat diubah)</Label>
            <textarea
              className="w-full h-32 p-3 text-sm rounded-md border border-slate-200 focus:ring-2 focus:ring-green-500 focus:outline-none resize-none bg-slate-50 text-slate-900"
              value={messagePreview}
              onChange={(e) => setMessagePreview(e.target.value)}
              placeholder="Pilih template atau ketik pesan Anda di sini..."
            />
            <div className="text-xs text-right text-slate-500">
              {messagePreview.length} karakter
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Batal</Button>
          <Button 
            className="bg-[#25D366] hover:bg-[#128C7E] text-white flex items-center gap-2" 
            onClick={handleSend}
            disabled={!internationalPhone || !messagePreview}
          >
            <Send className="w-4 h-4" /> Kirim ke WhatsApp
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default SendWhatsAppMessageDialog;