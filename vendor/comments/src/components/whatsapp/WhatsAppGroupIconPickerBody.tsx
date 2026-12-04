import React from 'react';
import { Camera, Check, Trash2, X } from 'lucide-react';
import { resolveMediaUrl } from '../../utils/uploadUtils';
import { PRESET_GROUP_COLORS, PRESET_GROUP_ICONS } from './WhatsAppGroupIconPicker.types';

export interface WhatsAppGroupIconPickerBodyProps {
  draftIcon: string;
  draftColor: string;
  hasPhoto: boolean;
  isUploading: boolean;
  isSaving: boolean;
  errorMsg: string | null;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onSelectIcon: (icon: string) => void;
  onSelectColor: (color: string) => void;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClose: () => void;
  onSave: () => void;
}

export const WhatsAppGroupIconPickerBody: React.FC<WhatsAppGroupIconPickerBodyProps> = ({
  draftIcon,
  draftColor,
  hasPhoto,
  isUploading,
  isSaving,
  errorMsg,
  fileInputRef,
  onSelectIcon,
  onSelectColor,
  onFileChange,
  onClose,
  onSave,
}) => {
  const isBusy = isUploading || isSaving;

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h4 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary, #111B21)' }}>
          Set Group Icon
        </h4>
        <button
          type="button"
          aria-label="Close group icon picker"
          disabled={isBusy}
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            padding: '4px',
            cursor: 'pointer',
            color: 'var(--text-muted, #64748B)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <X size={18} />
        </button>
      </div>

      {/* Preview & Photo Upload */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          padding: '0.75rem',
          backgroundColor: 'var(--bg-subtle, #F8FAFC)',
          borderRadius: '12px',
          border: '1px solid var(--border-color, #E2E8F0)',
        }}
      >
        <div
          data-testid="group-icon-preview"
          style={{
            width: '68px',
            height: '68px',
            borderRadius: '50%',
            backgroundColor: draftColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            flexShrink: 0,
            border: '2px solid rgba(0, 128, 105, 0.25)',
          }}
        >
          {hasPhoto ? (
            <img
              src={resolveMediaUrl(draftIcon)}
              alt="Group icon preview"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <span style={{ fontSize: '2.1rem', lineHeight: 1 }}>{draftIcon || '👥'}</span>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1, minWidth: 0 }}>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={onFileChange}
            data-testid="group-icon-file-input"
          />
          <button
            type="button"
            disabled={isBusy}
            onClick={() => fileInputRef.current?.click()}
            data-testid="group-icon-upload-btn"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              padding: '7px 12px',
              borderRadius: '8px',
              border: '1px solid var(--color-primary, #008069)',
              backgroundColor: 'var(--bg-success-light, #F0FDF4)',
              color: 'var(--color-primary, #008069)',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: isBusy ? 'not-allowed' : 'pointer',
              opacity: isBusy ? 0.65 : 1,
            }}
          >
            <Camera size={15} />
            <span>{isUploading ? 'Uploading photo...' : hasPhoto ? 'Change Photo' : 'Upload Photo'}</span>
          </button>

          {hasPhoto && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => onSelectIcon('👥')}
              data-testid="group-icon-remove-photo-btn"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '5px 10px',
                borderRadius: '8px',
                border: '1px solid var(--border-danger, #FECACA)',
                backgroundColor: 'var(--bg-danger-light, #FEF2F2)',
                color: 'var(--color-danger, #DC2626)',
                fontSize: '0.78rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Trash2 size={13} />
              <span>Remove Photo</span>
            </button>
          )}
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          style={{
            padding: '8px 10px',
            borderRadius: '8px',
            backgroundColor: 'var(--bg-danger-light, #FEF2F2)',
            border: '1px solid var(--border-danger, #FCA5A5)',
            color: 'var(--color-danger-dark, #B91C1C)',
            fontSize: '0.8rem',
          }}
        >
          {errorMsg}
        </div>
      )}

      {/* Preset Emoji Icons */}
      <div>
        <div
          style={{
            fontSize: '0.72rem',
            fontWeight: 700,
            color: 'var(--text-muted, #64748B)',
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            marginBottom: '8px',
          }}
        >
          Preset Icons
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
          {PRESET_GROUP_ICONS.map((icon) => {
            const isSelected = draftIcon === icon;
            return (
              <button
                key={icon}
                type="button"
                aria-label={`Select group icon ${icon}`}
                aria-pressed={isSelected}
                onClick={() => onSelectIcon(icon)}
                data-testid={`group-icon-preset-${icon}`}
                style={{
                  backgroundColor: isSelected ? draftColor : 'var(--bg-subtle, #F8FAFC)',
                  border: isSelected ? '2px solid var(--color-primary, #008069)' : '1px solid var(--border-color, #E2E8F0)',
                  borderRadius: '10px',
                  padding: '8px',
                  fontSize: '1.35rem',
                  lineHeight: 1.2,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {icon}
              </button>
            );
          })}
        </div>
      </div>

      {/* Theme Colors */}
      <div>
        <div
          style={{
            fontSize: '0.72rem',
            fontWeight: 700,
            color: 'var(--text-muted, #64748B)',
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            marginBottom: '8px',
          }}
        >
          Background Color
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
          {PRESET_GROUP_COLORS.map((color) => {
            const isSelected = draftColor.toLowerCase() === color.toLowerCase();
            return (
              <button
                key={color}
                type="button"
                aria-label={`Select background color ${color}`}
                aria-pressed={isSelected}
                onClick={() => onSelectColor(color)}
                data-testid={`group-color-preset-${color}`}
                style={{
                  width: '100%',
                  height: '32px',
                  borderRadius: '8px',
                  backgroundColor: color,
                  border: isSelected ? '2px solid var(--color-primary, #008069)' : '1px solid var(--border-strong, #CBD5E1)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {isSelected && <Check size={14} color="#008069" strokeWidth={3} />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
        <button
          type="button"
          disabled={isBusy}
          onClick={onClose}
          style={{
            flex: 1,
            padding: '10px',
            borderRadius: '10px',
            border: '1px solid var(--border-strong, #CBD5E1)',
            backgroundColor: 'var(--bg-subtle, #F8FAFC)',
            color: 'var(--text-secondary, #475569)',
            fontSize: '0.9rem',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={isBusy}
          onClick={onSave}
          data-testid="group-icon-save-btn"
          style={{
            flex: 1,
            padding: '10px',
            borderRadius: '10px',
            border: 'none',
            backgroundColor: 'var(--color-primary, #008069)',
            color: '#FFFFFF',
            fontSize: '0.9rem',
            fontWeight: 700,
            cursor: isBusy ? 'not-allowed' : 'pointer',
            opacity: isBusy ? 0.65 : 1,
          }}
        >
          {isSaving ? 'Saving...' : 'Save Icon'}
        </button>
      </div>
    </>
  );
};
