import React, { useEffect, useState } from 'react';

export interface DecimalInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'type'> {
  value?: number;
  onValueChange: (val: number) => void;
  min?: number;
}

const defaultInputStyle: React.CSSProperties = {
  padding: '0.625rem 0.875rem',
  borderRadius: 'var(--radius-md, 8px)',
  backgroundColor: 'var(--bg-secondary, #ffffff)',
  border: '1px solid var(--border-color, #d1d5db)',
  color: 'var(--text-primary, #111827)',
  fontSize: '0.9rem',
  outline: 'none',
  transition: 'border-color var(--transition-fast, 0.15s)',
  width: '100%',
  boxSizing: 'border-box',
};

/**
 * Controlled non-negative decimal input that preserves intermediate typing states
 * (such as empty string on Backspace, "0", and "0.") while syncing numeric values.
 */
export const DecimalInput = React.forwardRef<HTMLInputElement, DecimalInputProps>(
  ({ value = 0, onValueChange, min = 0, placeholder = '0', style, onBlur, ...props }, ref) => {
    const initialNum = Math.max(min, Number(value) || 0);
    const [rawText, setRawText] = useState<string>(() => (initialNum === 0 ? '' : String(initialNum)));

    useEffect(() => {
      const numericProp = Math.max(min, Number(value) || 0);
      const numericRaw = Math.max(min, Number(rawText) || 0);
      if (numericRaw !== numericProp) {
        setRawText(numericProp === 0 ? '' : String(numericProp));
      }
    }, [value, min]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const next = e.target.value;
      if (!/^\d*(\.\d*)?$/.test(next)) {
        return;
      }
      setRawText(next);
      const parsed = next === '' || next === '.' ? 0 : Number(next);
      if (Number.isFinite(parsed)) {
        onValueChange(Math.max(min, parsed));
      }
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      const parsed = Number(rawText) || 0;
      if (rawText === '' || parsed <= min) {
        setRawText(min > 0 ? String(min) : '');
      } else if (rawText.startsWith('.')) {
        setRawText(`0${rawText}`);
      } else if (rawText.endsWith('.')) {
        setRawText(rawText.slice(0, -1));
      }
      onBlur?.(e);
    };

    return (
      <input
        ref={ref}
        type="text"
        inputMode="decimal"
        placeholder={placeholder}
        value={rawText}
        onChange={handleChange}
        onBlur={handleBlur}
        style={{ ...defaultInputStyle, ...style }}
        {...props}
      />
    );
  }
);

DecimalInput.displayName = 'DecimalInput';
