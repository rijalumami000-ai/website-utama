import { useState, useCallback } from 'react';
import { supabase } from '@/lib/customSupabaseClient';

export const generateRegistrationNumber = async () => {
  const year = new Date().getFullYear();
  let isUnique = false;
  let newNumber = '';

  while (!isUnique) {
    const randomDigits = Math.floor(Math.random() * 1000000000).toString().padStart(9, '0');
    newNumber = `PSB-${year}-${randomDigits}`;

    const { data, error } = await supabase
      .from('registrations')
      .select('registration_number')
      .eq('registration_number', newNumber)
      .limit(1);

    if (error) {
      console.error('Error checking registration number:', error);
      throw error;
    }

    if (!data || data.length === 0) {
      isUnique = true;
    }
  }

  return newNumber;
};

export const useRegistrationNumber = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const generateNumber = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      return await generateRegistrationNumber();
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { generateNumber, loading, error };
};