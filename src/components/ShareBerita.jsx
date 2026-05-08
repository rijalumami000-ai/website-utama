import React from 'react';
import { Facebook, Twitter, Phone, Mail, Link as LinkIcon } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { useTranslation } from '@/hooks/useTranslation';

const ShareBerita = ({ beritaTitle, beritaUrl, beritaDescription }) => {
  const { toast } = useToast();
  const { t } = useTranslation();
  
  const currentUrl = beritaUrl || window.location.href;
  const encodedUrl = encodeURIComponent(currentUrl);
  const encodedTitle = encodeURIComponent(beritaTitle || '');
  const encodedDesc = encodeURIComponent(beritaDescription || '');

  const shareLinks = {
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    twitter: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
    whatsapp: `https://api.whatsapp.com/send?text=${encodedTitle}%20${encodedUrl}`,
    email: `mailto:?subject=${encodedTitle}&body=${encodedDesc}%0A%0A${encodedUrl}`
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      toast({
        title: t('common.copied', 'Copied to clipboard!'),
        duration: 2000,
        className: "bg-green-50 border-green-200 text-green-800"
      });
    } catch (err) {
      toast({
        title: "Failed to copy link",
        variant: "destructive"
      });
    }
  };

  const buttons = [
    { name: 'Facebook', icon: Facebook, color: '#1877F2', link: shareLinks.facebook },
    { name: 'Twitter', icon: Twitter, color: '#000000', link: shareLinks.twitter },
    { name: 'WhatsApp', icon: Phone, color: '#25D366', link: shareLinks.whatsapp },
    { name: 'Email', icon: Mail, color: '#EA4335', link: shareLinks.email },
  ];

  return (
    <div className="flex flex-col md:flex-row items-start md:items-center gap-4 py-6 border-y border-gray-100 dark:border-gray-800 my-8">
      <span className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
        {t('common.share', 'Share')}
      </span>
      <div className="flex flex-wrap gap-2">
        {buttons.map((btn) => (
          <a
            key={btn.name}
            href={btn.link}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center w-10 h-10 rounded-full text-white transition-all duration-300 hover:scale-110 hover:brightness-90 shadow-sm"
            style={{ backgroundColor: btn.color }}
            aria-label={`Share on ${btn.name}`}
          >
            <btn.icon className="w-4 h-4" />
          </a>
        ))}
        <button
          onClick={handleCopyLink}
          className="flex items-center justify-center w-10 h-10 rounded-full text-white transition-all duration-300 hover:scale-110 hover:brightness-90 shadow-sm bg-gray-500 hover:bg-gray-600"
          title={t('common.copy_link', 'Copy Link')}
        >
          <LinkIcon className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default ShareBerita;