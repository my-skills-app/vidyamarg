'use client'

import React, { useState, useEffect, useMemo } from 'react';
import { Calendar, Check, Clock, Sparkles, X, Edit3, ListFilter } from 'lucide-react';

interface DateOfBirthPickerProps {
  value?: string; // YYYY-MM-DD format
  onChange: (date: string) => void;
  label?: string;
  required?: boolean;
  className?: string;
  helperText?: string;
}

export const DateOfBirthPicker: React.FC<DateOfBirthPickerProps> = ({
  value = '',
  onChange,
  label = 'Date of Birth',
  required = false,
  className = '',
  helperText,
}) => {
  // Parse incoming value (YYYY-MM-DD)
  const parsed = useMemo(() => {
    if (!value || !value.includes('-')) {
      return { year: '', month: '', day: '' };
    }
    const [y, m, d] = value.split('-');
    return {
      year: y || '',
      month: m ? String(parseInt(m, 10)).padStart(2, '0') : '',
      day: d ? String(parseInt(d, 10)).padStart(2, '0') : '',
    };
  }, [value]);

  const [selectedDay, setSelectedDay] = useState(parsed.day);
  const [selectedMonth, setSelectedMonth] = useState(parsed.month);
  const [selectedYear, setSelectedYear] = useState(parsed.year);

  // Manual type text (DD/MM/YYYY)
  const [typedDate, setTypedDate] = useState(() => {
    if (parsed.year && parsed.month && parsed.day) {
      return `${parsed.day}/${parsed.month}/${parsed.year}`;
    }
    return '';
  });

  const [inputMode, setInputMode] = useState<'dropdown' | 'type'>('dropdown');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Sync internal states when value prop changes from outside
  useEffect(() => {
    setSelectedDay(parsed.day);
    setSelectedMonth(parsed.month);
    setSelectedYear(parsed.year);
    if (parsed.year && parsed.month && parsed.day) {
      setTypedDate(`${parsed.day}/${parsed.month}/${parsed.year}`);
    } else if (!value) {
      setTypedDate('');
    }
  }, [value, parsed.day, parsed.month, parsed.year]);

  // Year range calculation (from 14 years old to 60 years old)
  const currentYear = new Date().getFullYear();
  const years = useMemo(() => {
    const list: number[] = [];
    for (let y = currentYear - 14; y >= 1965; y--) {
      list.push(y);
    }
    return list;
  }, [currentYear]);

  const months = [
    { value: '01', label: '01 - Jan' },
    { value: '02', label: '02 - Feb' },
    { value: '03', label: '03 - Mar' },
    { value: '04', label: '04 - Apr' },
    { value: '05', label: '05 - May' },
    { value: '06', label: '06 - Jun' },
    { value: '07', label: '07 - Jul' },
    { value: '08', label: '08 - Aug' },
    { value: '09', label: '09 - Sep' },
    { value: '10', label: '10 - Oct' },
    { value: '11', label: '11 - Nov' },
    { value: '12', label: '12 - Dec' },
  ];

  // Days in month based on month and leap year
  const daysInMonth = useMemo(() => {
    if (!selectedMonth) return 31;
    const m = parseInt(selectedMonth, 10);
    const y = selectedYear ? parseInt(selectedYear, 10) : 2000;
    return new Date(y, m, 0).getDate();
  }, [selectedMonth, selectedYear]);

  // Calculate age
  const calculatedAge = useMemo(() => {
    if (!selectedYear || !selectedMonth || !selectedDay) return null;
    const birthDate = new Date(`${selectedYear}-${selectedMonth}-${selectedDay}`);
    if (isNaN(birthDate.getTime())) return null;

    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age >= 0 ? age : null;
  }, [selectedYear, selectedMonth, selectedDay]);

  // Emit change when dropdown changes
  const handleDropdownChange = (d: string, m: string, y: string) => {
    setSelectedDay(d);
    setSelectedMonth(m);
    setSelectedYear(y);
    setErrorMessage(null);

    if (d && m && y) {
      const formatted = `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
      onChange(formatted);
      setTypedDate(`${d.padStart(2, '0')}/${m.padStart(2, '0')}/${y}`);
    } else {
      onChange('');
    }
  };

  // Quick Preset click (e.g. 18, 20, 22, 25 years old)
  const handleQuickPreset = (ageYears: number) => {
    const targetYear = currentYear - ageYears;
    const defaultMonth = '07';
    const defaultDay = '15';
    handleDropdownChange(defaultDay, defaultMonth, String(targetYear));
  };

  // Direct Typing Handler with auto-formatting DD/MM/YYYY
  const handleTypeChange = (text: string) => {
    // Keep numbers and slashes
    let cleaned = text.replace(/[^0-9/]/g, '');

    // Auto-insert slashes if typing numbers continuously
    if (!text.includes('/') && cleaned.length >= 2) {
      if (cleaned.length <= 4) {
        cleaned = `${cleaned.slice(0, 2)}/${cleaned.slice(2)}`;
      } else {
        cleaned = `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}/${cleaned.slice(4, 8)}`;
      }
    }

    setTypedDate(cleaned);

    // Validate DD/MM/YYYY pattern
    const match = cleaned.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (match) {
      const d = parseInt(match[1], 10);
      const m = parseInt(match[2], 10);
      const y = parseInt(match[3], 10);

      if (m < 1 || m > 12) {
        setErrorMessage('Month must be between 01 and 12');
        return;
      }
      const maxD = new Date(y, m, 0).getDate();
      if (d < 1 || d > maxD) {
        setErrorMessage(`Day must be between 01 and ${maxD} for month ${m}`);
        return;
      }
      if (y < 1950 || y > currentYear) {
        setErrorMessage(`Year must be between 1950 and ${currentYear}`);
        return;
      }

      setErrorMessage(null);
      const padD = String(d).padStart(2, '0');
      const padM = String(m).padStart(2, '0');
      const iso = `${y}-${padM}-${padD}`;
      setSelectedDay(padD);
      setSelectedMonth(padM);
      setSelectedYear(String(y));
      onChange(iso);
    } else {
      if (cleaned.length >= 10) {
        setErrorMessage('Invalid format. Please use DD/MM/YYYY');
      } else {
        setErrorMessage(null);
      }
    }
  };

  const handleClear = () => {
    setSelectedDay('');
    setSelectedMonth('');
    setSelectedYear('');
    setTypedDate('');
    setErrorMessage(null);
    onChange('');
  };

  return (
    <div className={`space-y-1.5 ${className}`}>
      {/* Label and mode toggle header */}
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-200 flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
          <span>{label} {required && <span className="text-red-600">*</span>}</span>
        </label>

        {/* Mode switch */}
        <div className="flex items-center gap-1 text-[10px] bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg p-0.5">
          <button
            type="button"
            onClick={() => setInputMode('dropdown')}
            className={`px-2 py-0.5 rounded transition-all flex items-center gap-1 ${
              inputMode === 'dropdown'
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold shadow-xs'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
            }`}
            title="Choose Day, Month & Year easily from dropdowns"
          >
            <ListFilter className="w-3 h-3" />
            <span>Select (Easy)</span>
          </button>
          <button
            type="button"
            onClick={() => setInputMode('type')}
            className={`px-2 py-0.5 rounded transition-all flex items-center gap-1 ${
              inputMode === 'type'
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold shadow-xs'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
            }`}
            title="Type date in DD/MM/YYYY format"
          >
            <Edit3 className="w-3 h-3" />
            <span>Type DD/MM/YYYY</span>
          </button>
        </div>
      </div>

      {/* DROPDOWN SELECTORS MODE */}
      {inputMode === 'dropdown' ? (
        <div className="grid grid-cols-3 gap-2">
          {/* Day */}
          <div>
            <select
              value={selectedDay}
              onChange={(e) => handleDropdownChange(e.target.value, selectedMonth, selectedYear)}
              className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-2.5 py-2 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-zinc-300 dark:ring-zinc-700 transition-all font-medium"
            >
              <option value="" className="text-zinc-500 dark:text-zinc-400">Day (DD)</option>
              {Array.from({ length: daysInMonth }, (_, i) => {
                const dayVal = String(i + 1).padStart(2, '0');
                return (
                  <option key={dayVal} value={dayVal}>
                    {dayVal}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Month */}
          <div>
            <select
              value={selectedMonth}
              onChange={(e) => handleDropdownChange(selectedDay, e.target.value, selectedYear)}
              className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-2.5 py-2 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-zinc-300 dark:ring-zinc-700 transition-all font-medium"
            >
              <option value="" className="text-zinc-500 dark:text-zinc-400">Month</option>
              {months.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          {/* Year */}
          <div>
            <select
              value={selectedYear}
              onChange={(e) => handleDropdownChange(selectedDay, selectedMonth, e.target.value)}
              className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-2.5 py-2 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-zinc-300 dark:ring-zinc-700 transition-all font-medium"
            >
              <option value="" className="text-zinc-500 dark:text-zinc-400">Year (YYYY)</option>
              {years.map((y) => (
                <option key={y} value={String(y)}>
                  {y} ({currentYear - y} yrs)
                </option>
              ))}
            </select>
          </div>
        </div>
      ) : (
        /* DIRECT TYPE MODE (DD/MM/YYYY) */
        <div className="relative">
          <input
            type="text"
            placeholder="DD/MM/YYYY (e.g. 15/08/2002)"
            value={typedDate}
            onChange={(e) => handleTypeChange(e.target.value)}
            maxLength={10}
            className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-zinc-300 dark:ring-zinc-700 transition-all font-mono"
          />
          {/* Native HTML Date Picker button overlay on right */}
          <div className="absolute right-2 top-1.5 flex items-center gap-1">
            <label
              className="p-1 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:text-zinc-200 cursor-pointer transition-colors"
              title="Pick from calendar"
            >
              <Calendar className="w-3.5 h-3.5" />
              <input
                type="date"
                value={value}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val) {
                    const [y, m, d] = val.split('-');
                    handleDropdownChange(d, m, y);
                  }
                }}
                className="sr-only [color-scheme:dark]"
              />
            </label>
            {value && (
              <button
                type="button"
                onClick={handleClear}
                className="p-1 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-red-600 transition-colors"
                title="Clear date"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Error message */}
      {errorMessage && (
        <p className="text-[11px] text-red-600 font-medium animate-in fade-in duration-200">
          ⚠️ {errorMessage}
        </p>
      )}

      {/* Quick Age Presets & Age Badge */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
        {/* Quick Age Presets */}
        <div className="flex items-center gap-1 flex-wrap">
          <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-medium">Quick Age:</span>
          {[
            { age: 18, label: '18y' },
            { age: 20, label: '20y' },
            { age: 22, label: '22y' },
            { age: 24, label: '24y' },
            { age: 26, label: '26y' },
          ].map((preset) => (
            <button
              key={preset.age}
              type="button"
              onClick={() => handleQuickPreset(preset.age)}
              className="px-1.5 py-0.5 rounded bg-white dark:bg-zinc-950 hover:bg-slate-850 hover:text-zinc-700 dark:text-zinc-200 text-zinc-500 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800 text-[10px] font-mono transition-colors"
            >
              {preset.label}
            </button>
          ))}
          {value && (
            <button
              type="button"
              onClick={handleClear}
              className="text-[10px] text-zinc-500 dark:text-zinc-400 hover:text-red-600 underline ml-1"
            >
              Clear
            </button>
          )}
        </div>

        {/* Calculated Age Preview */}
        {calculatedAge !== null ? (
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-zinc-900/10 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 text-[10px] font-semibold">
            <Check className="w-3 h-3" />
            <span>Age: {calculatedAge} Years ({calculatedAge >= 18 ? 'Adult' : 'Minor'})</span>
          </div>
        ) : (
          <span className="text-[10px] text-zinc-500 dark:text-zinc-400">
            {helperText || 'Select DOB to verify eligibility'}
          </span>
        )}
      </div>
    </div>
  );
};
