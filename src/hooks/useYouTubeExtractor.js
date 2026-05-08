import { useCallback } from 'react';

export const useYouTubeExtractor = () => {
  const extractId = useCallback((urlOrId) => {
    if (!urlOrId) return null;
    
    // Check if it's already a raw 11-character ID
    if (/^[a-zA-Z0-9_-]{11}$/.test(urlOrId)) {
      return urlOrId;
    }
    
    // Regex to match various YouTube URL formats
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = urlOrId.match(regExp);
    
    if (match && match[2].length === 11) {
      return match[2];
    }
    
    return null;
  }, []);

  const getThumbnail = useCallback((id) => {
    if (!id) return null;
    return `https://img.youtube.com/vi/${id}/maxresdefault.jpg`;
  }, []);

  const validate = useCallback((urlOrId) => {
    const id = extractId(urlOrId);
    if (!id) {
      return { isValid: false, error: 'Format URL atau ID YouTube tidak valid', youtubeId: null, thumbnailUrl: null };
    }
    return {
      isValid: true,
      error: null,
      youtubeId: id,
      thumbnailUrl: getThumbnail(id)
    };
  }, [extractId, getThumbnail]);

  return { extractId, getThumbnail, validate };
};