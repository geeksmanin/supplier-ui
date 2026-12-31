import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import { SharedStatutoryMatch } from '../services/gstService';

export interface TradeNameComboboxProps {
  value: string;
  onChange: (value: string) => void;
  options?: string[];
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  style?: React.CSSProperties;
}

export const TradeNameCombobox: React.FC<TradeNameComboboxProps> = ({
  value,
  onChange,
  options = [],
  placeholder = 'e.g. Swastik Supermarket',
  className = 'business-field-input',
  disabled = false,
  style,
}) => {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const hasOptions = options.length > 0;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!hasOptions) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      e.stopPropagation();
      if (!open) {
        setOpen(true);
        setActiveIndex(0);
      } else {
        setActiveIndex((prev) => (prev + 1) % options.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      e.stopPropagation();
      if (!open) {
        setOpen(true);
        setActiveIndex(options.length - 1);
      } else {
        setActiveIndex((prev) => (prev <= 0 ? options.length - 1 : prev - 1));
      }
    } else if (e.key === 'Enter' && open && activeIndex >= 0 && activeIndex < options.length) {
      e.preventDefault();
      e.stopPropagation();
      onChange(options[activeIndex]);
      setOpen(false);
    } else if (e.key === 'Escape' && open) {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} style={{ position: 'relative', width: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
        <input
          type="text"
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => {
            if (hasOptions) setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={className}
          style={{ ...style, ...(hasOptions ? { paddingRight: 32 } : {}) }}
          aria-expanded={hasOptions ? open : undefined}
          aria-autocomplete={hasOptions ? 'list' : undefined}
        />
        {hasOptions && !disabled && (
          <button
            type="button"
            tabIndex={-1}
            aria-label="Toggle trade name options"
            onClick={() => setOpen((prev) => !prev)}
            style={{
              position: 'absolute',
              right: 8,
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              padding: 2,
              display: 'flex',
              alignItems: 'center',
              color: '#64748b',
            }}
          >
            <ChevronDown size={16} />
          </button>
        )}
      </div>

      {hasOptions && open && (
        <ul
          role="listbox"
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            zIndex: 40,
            margin: '4px 0 0',
            padding: 4,
            listStyle: 'none',
            backgroundColor: '#ffffff',
            border: '1px solid #cbd5e1',
            borderRadius: 8,
            boxShadow: '0 8px 20px rgba(15, 23, 42, 0.12)',
            maxHeight: 220,
            overflowY: 'auto',
          }}
        >
          {options.map((opt, idx) => {
            const isSelected = opt === value;
            const isActive = idx === activeIndex;
            return (
              <li
                key={opt}
                role="option"
                aria-selected={isSelected}
                onMouseDown={(e) => {
                  e.preventDefault();
                  onChange(opt);
                  setOpen(false);
                }}
                style={{
                  padding: '7px 10px',
                  fontSize: 13,
                  borderRadius: 6,
                  cursor: 'pointer',
                  backgroundColor: isActive ? '#eff6ff' : isSelected ? '#f1f5f9' : 'transparent',
                  color: '#0f172a',
                  fontWeight: isSelected ? 600 : 400,
                }}
              >
                {opt}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export const SharedStatutoryWarningBanner: React.FC<{ matches: SharedStatutoryMatch[] }> = ({ matches }) => {
  if (!matches || matches.length === 0) return null;
  return (
    <div
      role="alert"
      style={{
        marginTop: 8,
        padding: '10px 12px',
        borderRadius: 8,
        border: '1px solid #f59e0b',
        backgroundColor: '#fffbeb',
        color: '#92400e',
        fontSize: 12.5,
        lineHeight: 1.45,
      }}
    >
      <strong>Existing GSTIN / PAN detected:</strong>{' '}
      {matches
        .map((m) => `${m.trade_name || m.name}${m.code ? ` (${m.code})` : ''}`)
        .join(', ')}
      . You can still save as a sister firm / multi-state entity after confirming.
    </div>
  );
};
