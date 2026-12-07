import React, { useEffect, useState } from 'react';
import { Calendar } from 'lucide-react';
import { formatDateDDMMYYYY, parseFlexibleDateInput } from '../../shared/dates';

interface DateInputProps {
  value: string; // YYYY-MM-DD or ''
  onChange: (isoYmd: string) => void;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  placeholder?: string;
  'aria-label'?: string;
}

export function isoYmdToDmy(iso?: string | null): string {
  const s = (iso || '').trim();
  if (!s) return '';
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.slice(0, 10));
  if (m) return `${m[3]}/${m[2]}/${m[1]}`;
  const formatted = formatDateDDMMYYYY(s);
  return formatted === '—' ? '' : formatted;
}

export function dmyToIsoYmd(raw?: string | null): string | null {
  const parsed = parseFlexibleDateInput(raw);
  if (!parsed) return null;
  return parsed.toISOString().slice(0, 10);
}

function autoFormatDmyInput(raw: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw.trim())) {
    return isoYmdToDmy(raw.trim());
  }
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

export function DateInput({
  value,
  onChange,
  required = false,
  disabled = false,
  className = '',
  placeholder = 'dd/mm/yyyy',
  'aria-label': ariaLabel,
}: DateInputProps) {
  const [text, setText] = useState(() => isoYmdToDmy(value));
  const textInputRef = React.useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setText(isoYmdToDmy(value));
    textInputRef.current?.setCustomValidity('');
  }, [value]);

  function handleTextChange(e: React.ChangeEvent<HTMLInputElement>) {
    const inputEl = e.currentTarget;
    const raw = e.target.value;

    // Allow manual deletion of slashes cleanly
    const isDeleting = raw.length < text.length;
    const formatted = isDeleting ? raw.replace(/[^\d/]/g, '').slice(0, 10) : autoFormatDmyInput(raw);
    setText(formatted);

    if (!formatted.trim()) {
      inputEl.setCustomValidity('');
      onChange('');
      return;
    }

    if (formatted.length === 10) {
      const iso = dmyToIsoYmd(formatted);
      if (iso) {
        inputEl.setCustomValidity('');
        onChange(iso);
      } else {
        inputEl.setCustomValidity('Enter a valid date in dd/mm/yyyy format');
      }
    } else {
      inputEl.setCustomValidity('Enter a valid date in dd/mm/yyyy format');
    }
  }

  function handleBlur(e: React.FocusEvent<HTMLInputElement>) {
    const inputEl = e.currentTarget;
    const trimmed = text.trim();
    if (!trimmed) {
      inputEl.setCustomValidity('');
      if (value) onChange('');
      return;
    }
    const iso = dmyToIsoYmd(trimmed);
    if (iso) {
      inputEl.setCustomValidity('');
      setText(isoYmdToDmy(iso));
      if (iso !== value) onChange(iso);
    } else {
      inputEl.setCustomValidity('Enter a valid date in dd/mm/yyyy format');
    }
  }

  return (
    <div className="relative flex items-center">
      <input
        ref={textInputRef}
        type="text"
        inputMode="numeric"
        maxLength={10}
        required={required}
        disabled={disabled}
        aria-label={ariaLabel}
        placeholder={placeholder}
        value={text}
        onChange={handleTextChange}
        onBlur={handleBlur}
        className={`${className} pr-9 font-mono`}
      />
      <div
        className={`absolute right-2.5 flex items-center justify-center ${
          disabled ? 'opacity-40 pointer-events-none' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
        }`}
        title="Pick date from calendar"
      >
        <Calendar className="h-4 w-4 pointer-events-none" />
        <input
          type="date"
          tabIndex={-1}
          disabled={disabled}
          value={value && /^\d{4}-\d{2}-\d{2}/.test(value) ? value.slice(0, 10) : ''}
          onChange={(e) => {
            const iso = e.target.value;
            setText(isoYmdToDmy(iso));
            onChange(iso);
          }}
          aria-label={ariaLabel ? `${ariaLabel} calendar picker` : 'Calendar picker'}
          className="absolute inset-0 h-full w-full opacity-0 cursor-pointer"
        />
      </div>
    </div>
  );
}
