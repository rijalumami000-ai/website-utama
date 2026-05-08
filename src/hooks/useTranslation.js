import { useContext, useState, useEffect } from 'react';
import { LanguageContext } from '@/contexts/LanguageContext';
import { translateText, translateObject, translateArray } from '@/services/translationService';

export const useTranslation = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useTranslation must be used within a LanguageProvider');
  }

  const { currentLanguage, setLanguage, t, availableLanguages } = context;

  // Helper for dynamic content translation
  const translateDynamic = async (text) => {
    return await translateText(text, currentLanguage);
  };

  return {
    t,
    currentLanguage,
    setLanguage,
    availableLanguages,
    translateDynamic,
    translateObject: (obj, keys) => translateObject(obj, currentLanguage, keys),
    translateArray: (arr, keys) => translateArray(arr, currentLanguage, keys)
  };
};