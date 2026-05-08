export const generateOrganizationSchema = () => {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Pondok Pesantren Al-Hamid",
    "url": "https://alhamid.com",
    "logo": "https://alhamid.com/logo.png",
    "contactPoint": {
      "@type": "ContactPoint",
      "telephone": "+62-812-3456-7890",
      "contactType": "customer service"
    }
  };
};

export const generateLocalBusinessSchema = () => {
  return {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    "name": "Pondok Pesantren Al-Hamid Cintamulya",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Cintamulya",
      "addressLocality": "Candipuro",
      "addressRegion": "Lampung",
      "addressCountry": "ID"
    }
  };
};

export const generateNewsArticleSchema = (title, image, datePublished, authorName) => {
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "headline": title,
    "image": [image],
    "datePublished": datePublished,
    "author": [{
      "@type": "Person",
      "name": authorName
    }]
  };
};

export const injectStructuredData = (schemaData) => {
  if (typeof document === 'undefined') return;
  
  const existingScript = document.getElementById('structured-data-script');
  if (existingScript) {
    existingScript.remove();
  }

  const script = document.createElement('script');
  script.id = 'structured-data-script';
  script.type = 'application/ld+json';
  script.text = JSON.stringify(schemaData);
  document.head.appendChild(script);
};