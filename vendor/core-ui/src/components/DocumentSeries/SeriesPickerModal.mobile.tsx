import React from 'react';
import { X } from 'lucide-react';
import { Z_INDEX } from '../../constants';
import { SeriesPickerList, type SeriesPickerModalViewProps } from './SeriesPickerList';

export const SeriesPickerModalMobile: React.FC<SeriesPickerModalViewProps> = ({
  title,
  handleKeyDown,
  onClose,
  ...listProps
}) => (
  <div
    data-testid="series-picker-modal"
    onKeyDown={handleKeyDown}
    onClick={onClose}
    style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.45)',
      backdropFilter: 'blur(3px)',
      display: 'flex',
      alignItems: 'flex-end',
      justifyContent: 'center',
      zIndex: Z_INDEX?.MODAL ? Z_INDEX.MODAL + 20 : 10020,
    }}
  >
    <div
      onClick={(e) => e.stopPropagation()}
      style={{
        width: '100%',
        maxHeight: '85vh',
        backgroundColor: 'var(--bg-primary, #ffffff)',
        borderTopLeftRadius: '18px',
        borderTopRightRadius: '18px',
        boxShadow: 'var(--shadow-lg)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 16px',
          borderBottom: '1px solid var(--border-color, #d1d5db)',
          backgroundColor: 'var(--bg-tertiary, #f3f4f6)',
        }}
      >
        <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>{title}</h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close series picker"
          style={{
            border: 'none',
            backgroundColor: 'transparent',
            color: 'var(--text-secondary, #6b7280)',
            cursor: 'pointer',
            padding: '4px',
          }}
        >
          <X size={18} />
        </button>
      </div>

      <SeriesPickerList {...listProps} onClose={onClose} />
    </div>
  </div>
);
