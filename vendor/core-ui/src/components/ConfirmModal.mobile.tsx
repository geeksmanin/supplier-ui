import React from 'react';
import { Button } from './Button';
import { ConfirmModalProps } from './ConfirmModal.types';

export const ConfirmModalMobile: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = 'Confirm',
  cancelText = 'Discard',
  confirmLabel,
  cancelLabel,
  variant = 'danger',
}) => {
  if (!isOpen) return null;
  const resolvedConfirmText = confirmLabel ?? confirmText;
  const resolvedCancelText = cancelLabel ?? cancelText;

  return (
    <>
      <div
        style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.45)',
          backdropFilter: 'blur(4px)',
          zIndex: 100000,
        }}
        onClick={onCancel}
      />
      <div
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'var(--bg-primary, #ffffff)',
          borderTopLeftRadius: '18px',
          borderTopRightRadius: '18px',
          boxShadow: '0 -10px 30px rgba(15, 23, 42, 0.2)',
          borderTop: '1px solid var(--border-color, #e2e8f0)',
          padding: '0.75rem 1.25rem calc(1.25rem + env(safe-area-inset-bottom, 0px))',
          zIndex: 100001,
          fontFamily: 'Inter, system-ui, sans-serif',
        }}
      >
        <div
          style={{
            width: '36px',
            height: '4px',
            borderRadius: '999px',
            backgroundColor: '#cbd5e1',
            margin: '0 auto 1rem auto',
          }}
        />
        <h3
          style={{
            margin: '0 0 0.5rem 0',
            fontSize: '1.05rem',
            fontWeight: 700,
            color: 'var(--text-primary, #1f2937)',
          }}
        >
          {title}
        </h3>
        <p
          style={{
            margin: '0 0 1.25rem 0',
            fontSize: '0.9rem',
            color: 'var(--text-secondary, #4b5563)',
            lineHeight: 1.5,
          }}
        >
          {message}
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <Button
            variant={variant}
            onClick={onConfirm}
            style={{
              width: '100%',
              backgroundColor: variant === 'danger' ? '#ef4444' : '#1a56db',
              color: '#ffffff',
            }}
          >
            {resolvedConfirmText}
          </Button>
          <Button
            variant="secondary"
            onClick={onCancel}
            style={{
              width: '100%',
              backgroundColor: '#f1f5f9',
              color: '#334155',
              border: '1px solid #cbd5e1',
            }}
          >
            {resolvedCancelText}
          </Button>
        </div>
      </div>
    </>
  );
};
