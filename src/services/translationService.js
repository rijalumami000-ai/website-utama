import { supabase } from '@/lib/customSupabaseClient';

export const getTranslationFromCache = async (text, language) => {
  if (!text) return null;
  try {
    const { data, error } = await supabase
      .from('translations_cache')
      .select('translated_text')
      .eq('original_text', text)
      .eq('language', language)
      .maybeSingle();
      
    if (error) throw error;
    return data?.translated_text || null;
  } catch (err) {
    console.error('Error reading translation cache:', err);
    return null;
  }
};

export const cacheTranslation = async (text, language, translatedText) => {
  if (!text || !translatedText) return;
  try {
    const { error } = await supabase
      .from('translations_cache')
      .insert([{
        original_text: text,
        language: language,
        translated_text: translatedText
      }]);
    if (error) throw error;
  } catch (err) {
    console.error('Error caching translation:', err);
  }
};

export const translateText = async (text, targetLanguage) => {
  if (!text || targetLanguage === 'id') return text;

  try {
    // Check cache first
    const cached = await getTranslationFromCache(text, targetLanguage);
    if (cached) return cached;

    // Simulate API Call for translation (Fallback/Mock for frontend-only env)
    // In a real scenario, this would call Google Translate API via Edge Function
    console.log(`Translating to ${targetLanguage}: ${text.substring(0, 20)}...`);
    
    // Fallback pseudo-translation for demonstration since we can't reliably hit Google API directly from client w/o keys
    const mockTranslation = `[${targetLanguage.toUpperCase()}] ${text}`;
    
    // Save to cache
    await cacheTranslation(text, targetLanguage, mockTranslation);
    
    return mockTranslation;
  } catch (error) {
    console.error('Translation error:', error);
    return text; // Fallback to original text
  }
};

export const translateObject = async (obj, targetLanguage, keysToTranslate = []) => {
  if (!obj || targetLanguage === 'id') return obj;
  const translatedObj = { ...obj };
  
  for (const key of keysToTranslate) {
    if (translatedObj[key] && typeof translatedObj[key] === 'string') {
      translatedObj[key] = await translateText(translatedObj[key], targetLanguage);
    }
  }
  return translatedObj;
};

export const translateArray = async (arr, targetLanguage, keysToTranslate = []) => {
  if (!arr || !Array.isArray(arr) || targetLanguage === 'id') return arr;
  return Promise.all(arr.map(item => translateObject(item, targetLanguage, keysToTranslate)));
};