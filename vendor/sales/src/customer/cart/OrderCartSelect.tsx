import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

export interface OrderCartSelectProps {
  value: string;
  onChange: (val: string) => void;
  options: { value: string; label: string }[];
  placeholder: string;
  styles: any;
}

export const OrderCartSelect: React.FC<OrderCartSelectProps> = ({
  value,
  onChange,
  options,
  placeholder,
  styles,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <div ref={containerRef} style={styles.customSelectContainer}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        style={{
          ...styles.customSelectTrigger,
          color: selectedOption ? 'var(--text-main)' : 'var(--text-muted)',
        }}
      >
        <span style={styles.customSelectText}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          size={16}
          style={{
            color: 'var(--text-muted)',
            flexShrink: 0,
            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.2s ease',
          }}
        />
      </button>

      {isOpen && (
        <div style={styles.customSelectDropdown}>
          {options.length === 0 ? (
            <div style={styles.customSelectEmpty}>No options available</div>
          ) : (
            options.map((opt) => (
              <div
                key={opt.value}
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                }}
                style={{
                  ...styles.customSelectOption,
                  background: opt.value === value ? 'rgba(26, 86, 219, 0.08)' : 'transparent',
                  color: opt.value === value ? 'var(--primary)' : 'var(--text-main)',
                  fontWeight: opt.value === value ? 700 : 500,
                }}
              >
                {opt.label}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
