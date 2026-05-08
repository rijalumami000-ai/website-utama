import { updateMetaTags } from './metaTags';

const defaultMeta = {
  title: 'Pondok Pesantren Al-Hamid',
  description: 'Pendidikan Islam Berkualitas di Lampung',
  keywords: 'pesantren, al-hamid, lampung, pendidikan islam',
  image: 'https://alhamid.com/og-image.jpg'
};

const routeMetadata = {
  '/': {
    title: 'Beranda | Pondok Pesantren Al-Hamid',
    description: 'Selamat datang di Pondok Pesantren Al-Hamid. Mengintegrasikan pendidikan agama dan umum.',
    keywords: 'beranda pesantren, al hamid cintamulya',
  },
  '/tentang': {
    title: 'Tentang Kami | Pondok Pesantren Al-Hamid',
    description: 'Pelajari lebih lanjut tentang sejarah, visi, dan misi Pondok Pesantren Al-Hamid.',
    keywords: 'tentang al hamid, sejarah pesantren',
  },
  '/galeri': {
    title: 'Galeri | Pondok Pesantren Al-Hamid',
    description: 'Kumpulan foto kegiatan dan fasilitas di Pondok Pesantren Al-Hamid.',
    keywords: 'galeri pesantren, foto kegiatan al hamid',
  },
  '/video': {
    title: 'Video | Pondok Pesantren Al-Hamid',
    description: 'Tonton video kegiatan dan ceramah dari Pondok Pesantren Al-Hamid.',
    keywords: 'video pesantren, ceramah al hamid',
  },
  '/berita': {
    title: 'Berita & Artikel | Pondok Pesantren Al-Hamid',
    description: 'Berita terbaru dan artikel Islami dari Pondok Pesantren Al-Hamid.',
    keywords: 'berita pesantren, artikel islami',
  },
  '/kegiatan': {
    title: 'Kegiatan | Pondok Pesantren Al-Hamid',
    description: 'Jadwal dan dokumentasi kegiatan santri Pondok Pesantren Al-Hamid.',
    keywords: 'kegiatan santri, jadwal pesantren',
  },
  '/kotak-saran': {
    title: 'Kotak Saran | Pondok Pesantren Al-Hamid',
    description: 'Sampaikan kritik dan saran Anda untuk kemajuan Pondok Pesantren Al-Hamid.',
    keywords: 'saran pesantren, kontak al hamid',
  },
  '/hubungi-kami': {
    title: 'Kontak | Pondok Pesantren Al-Hamid',
    description: 'Hubungi pengurus Pondok Pesantren Al-Hamid untuk informasi lebih lanjut.',
    keywords: 'kontak pesantren, alamat al hamid',
  }
};

export const getPageMetadata = (pathname) => {
  // Find exact match or use default
  const meta = routeMetadata[pathname] || defaultMeta;
  return {
    ...defaultMeta,
    ...meta
  };
};

export const generateCanonicalURL = (pathname) => {
  const baseUrl = 'https://alhamid.com';
  return `${baseUrl}${pathname}`;
};

export const updateOpenGraphTags = (metadata) => {
  updateMetaTags(metadata.title, metadata.description, metadata.keywords, metadata.image, metadata.url);
};