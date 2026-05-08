import { useState, useCallback } from 'react';

export const useFormValidation = () => {
  const [errors, setErrors] = useState({});

  const validateRequired = (value) => {
    return value !== undefined && value !== null && value.toString().trim() !== '';
  };

  const validateNIK = (nik) => {
    const isValid = /^\d{16}$/.test(nik);
    return isValid;
  };

  const validatePhoneNumber = (phone) => {
    const isValid = /^(\+62|62|0)8[1-9][0-9]{6,10}$/.test(phone);
    return isValid;
  };

  const validateEmail = (email) => {
    const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    return isValid;
  };

  const validateDate = (dateString) => {
    if (!dateString) return false;
    const selectedDate = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return selectedDate <= today;
  };

  const validateMinLength = (value, min) => {
    return value && value.toString().length >= min;
  };

  const validateField = useCallback((name, value, rules) => {
    let error = null;

    if (rules.required && !validateRequired(value)) {
      error = 'Field ini wajib diisi';
    } else if (value) {
      if (rules.isNIK && !validateNIK(value)) {
        error = 'NIK harus 16 digit angka';
      }
      if (rules.isPhone && !validatePhoneNumber(value)) {
        error = 'Format nomor HP tidak valid (mulai dengan 08 atau +62)';
      }
      if (rules.isEmail && !validateEmail(value)) {
        error = 'Format email tidak valid';
      }
      if (rules.isPastDate && !validateDate(value)) {
        error = 'Tanggal tidak boleh di masa depan';
      }
      if (rules.minLength && !validateMinLength(value, rules.minLength)) {
        error = `Minimal ${rules.minLength} karakter`;
      }
    }

    setErrors((prev) => ({
      ...prev,
      [name]: error
    }));

    return !error;
  }, []);

  const clearErrors = () => setErrors({});

  return {
    errors,
    validateField,
    clearErrors,
    setErrors
  };
};