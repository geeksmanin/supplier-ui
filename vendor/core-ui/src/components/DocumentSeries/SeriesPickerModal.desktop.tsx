import React from 'react';
import { X } from 'lucide-react';
import { Z_INDEX } from '../../constants';
import { SeriesPickerList, type SeriesPickerModalViewProps } from './SeriesPickerList';

export const SeriesPickerModalDesktop: React.FC<SeriesPickerModalViewProps> = ({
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
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: Z_INDEX?.MODAL ? Z_INDEX.MODAL + 20 : 10020,
      padding: '16px',
    }}
  >
    <div
      onClick={(e) => e.stopPropagation()}
      style={{
        width: '100%',
        maxWidth: '520px',
        backgroundColor: 'var(--bg-primary, #ffffff)',
        border: '1px solid var(--border-color, #d1d5db)',
        borderRadius: 'var(--radius-xl, 12px)',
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
        <div>
          <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>{title}</h3>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary, #6b7280)' }}>
            Arrow keys to move, Enter to confirm, Esc to cancel
          </span>
        </div>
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
