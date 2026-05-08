import React, { createContext, useState, useEffect } from 'react';
import translations from '@/locales/translations.json';

export const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [currentLanguage, setCurrentLanguageState] = useState(() => {
    return localStorage.getItem('app_language') || 'id';
  });

  const availableLanguages = ['id', 'en', 'ar'];

  const setLanguage = (lang) => {
    if (availableLanguages.includes(lang)) {
      setCurrentLanguageState(lang);
      localStorage.setItem('app_language', lang);
      document.documentElement.lang = lang;
      if (lang === 'ar') {
        document.documentElement.dir = 'rtl';
      } else {
        document.documentElement.dir = 'ltr';
      }
    }
  };

  useEffect(() => {
    document.documentElement.lang = currentLanguage;
    document.documentElement.dir = currentLanguage === 'ar' ? 'rtl' : 'ltr';
  }, [currentLanguage]);

  const t = (key, defaultValue = '') => {
    const keys = key.split('.');
    let value = translations[currentLanguage];
    
    for (const k of keys) {
      if (value && value[k]) {
        value = value[k];
      } else {
        value = undefined;
        break;
      }
    }
    
    return value || defaultValue || key;
  };

  return (
    <LanguageContext.Provider value={{ currentLanguage, availableLanguages, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};