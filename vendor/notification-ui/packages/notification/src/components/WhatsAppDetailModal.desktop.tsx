import React from 'react';
import { Button } from '@geeksman/core-ui';
import { WhatsApp3DIcon } from './WhatsApp3DIcon';
import { WhatsAppDetailModalBody, WhatsAppDetailModalBodyProps } from './WhatsAppDetailConsole';

export const WhatsAppDetailModalDesktop: React.FC<WhatsAppDetailModalBodyProps> = (props) => {
  const { connection, isConnected, onClose } = props;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(4px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
    >
      <div
        style={{
          backgroundColor: 'var(--color-surface, #ffffff)',
          borderRadius: '16px',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
          width: '100%',
          maxWidth: '680px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          border: '1px solid var(--color-border, #e2e8f0)',
        }}
      >
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid var(--color-border, #e2e8f0)',
            backgroundColor: 'var(--color-bg-subtle, #fafafa)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <WhatsApp3DIcon size={40} />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0, color: 'var(--color-text-primary, #0f172a)' }}>
                  +{connection.phone_number || connection.connection_id}
                </h2>
                <span
                  style={{
                    padding: '3px 10px',
                    borderRadius: '12px',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    backgroundColor: isConnected ? 'var(--color-success-bg, #dcfce7)' : 'var(--color-danger-bg, #fee2e2)',
                    color: isConnected ? 'var(--color-success, #15803d)' : 'var(--color-danger, #b91c1c)',
                    border: `1px solid ${isConnected ? 'var(--color-success-border, #bbf7d0)' : 'var(--color-danger-border, #fecaca)'}`,
                  }}
                >
                  {isConnected ? 'Connected' : 'Disconnected'}
                </span>
              </div>
              <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted, #64748b)' }}>
                Alias: <strong>{connection.display_name || '—'}</strong> | Connection ID:{' '}
                <code>{connection.connection_id}</code>
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ border: 'none', background: 'transparent', fontSize: '1.4rem', color: 'var(--color-text-muted, #94a3b8)', cursor: 'pointer', padding: '4px' }}
          >
            ✕
          </button>
        </div>

        <WhatsAppDetailModalBody {...props} />

        <div
          style={{
            padding: '12px 24px',
            borderTop: '1px solid var(--color-border, #e2e8f0)',
            backgroundColor: 'var(--color-bg-subtle, #fafafa)',
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};
