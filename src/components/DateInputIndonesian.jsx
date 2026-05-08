import React, { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

// Convert YYYY-MM-DD to DD/MM/YYYY
const toDisplayFormat = (dbDate) => {
  if (!dbDate) return '';
  const parts = dbDate.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dbDate;
};

// Convert DD/MM/YYYY to YYYY-MM-DD
const toDbFormat = (displayDate) => {
  if (!displayDate) return '';
  const parts = displayDate.split('/');
  if (parts.length === 3) {
    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  }
  return displayDate;
};

const isValidDate = (dateString) => {
  const parts = dateString.split('/');
  if (parts.length !== 3) return false;
  
  const day = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10);
  const year = parseInt(parts[2], 10);
  
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;
  if (year < 1900 || year > new Date().getFullYear()) return false;
  
  const date = new Date(year, month - 1, day);
  return date.getDate() === day && date.getMonth() === month - 1 && date.getFullYear() === year;
};

const DateInputIndonesian = ({ value, onChange, error, label, placeholder = "DD/MM/YYYY", required = false, name }) => {
  const [inputValue, setInputValue] = useState('');
  const [internalError, setInternalError] = useState('');

  useEffect(() => {
    // value from parent should be YYYY-MM-DD
    if (value && value.includes('-')) {
      setInputValue(toDisplayFormat(value));
    } else {
      setInputValue(value || '');
    }
  }, [value]);

  const handleChange = (e) => {
    let val = e.target.value;
    
    // Auto-format logic (adding slashes)
    val = val.replace(/[^\d/]/g, '');
    if (val.length === 2 && inputValue.length === 1 && !val.includes('/')) val += '/';
    if (val.length === 5 && inputValue.length === 4 && (val.match(/\//g) || []).length === 1) val += '/';
    if (val.length > 10) val = val.substring(0, 10);
    
    setInputValue(val);

    if (val.length === 10) {
      if (isValidDate(val)) {
        setInternalError('');
        if (onChange) {
          // Send YYYY-MM-DD to parent
          onChange({
            target: { name, value: toDbFormat(val) }
          });
        }
      } else {
        setInternalError('Format atau tanggal tidak valid.');
        // Still bubble up empty or raw so validation catches it
        if (onChange) onChange({ target: { name, value: '' } });
      }
    } else {
      if (val.length > 0) {
        setInternalError('Format harus DD/MM/YYYY');
      } else {
        setInternalError('');
      }
      if (onChange) onChange({ target: { name, value: '' } }); 
    }
  };

  const displayError = internalError || error;

  return (
    <div className="space-y-2">
      {label && <Label>{label} {required && <span className="text-red-500">*</span>}</Label>}
      <Input
        type="text"
        name={name}
        placeholder={placeholder}
        value={inputValue}
        onChange={handleChange}
        className={`text-slate-900 ${displayError ? 'border-red-500 focus-visible:ring-red-500' : ''}`}
        maxLength={10}
      />
      {displayError && <p className="text-xs text-red-500 font-medium">{displayError}</p>}
    </div>
  );
};

export default DateInputIndonesian;