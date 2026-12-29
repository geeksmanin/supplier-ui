import React from 'react';
import { Button } from '@geeksman/core-ui';
import { WhatsApp3DIcon } from './WhatsApp3DIcon';
import { WhatsAppDetailModalBody, WhatsAppDetailModalBodyProps } from './WhatsAppDetailConsole';

export const WhatsAppDetailModalMobile: React.FC<WhatsAppDetailModalBodyProps> = (props) => {
  const { connection, isConnected, onClose } = props;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.55)',
        backdropFilter: 'blur(4px)',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
      }}
    >
      <div
        style={{
          backgroundColor: 'var(--color-surface, #ffffff)',
          borderTopLeftRadius: '18px',
          borderTopRightRadius: '18px',
          width: '100%',
          maxHeight: '92vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          borderTop: '1px solid var(--color-border, #e2e8f0)',
        }}
      >
        <div
          style={{
            padding: '16px',
            borderBottom: '1px solid var(--color-border, #e2e8f0)',
            backgroundColor: 'var(--color-bg-subtle, #fafafa)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <WhatsApp3DIcon size={32} />
            <div>
              <h2 style={{ fontSize: '1rem', fontWeight: 700, margin: 0, color: 'var(--color-text-primary, #0f172a)' }}>
                +{connection.phone_number || connection.connection_id}
              </h2>
              <span style={{ fontSize: '0.72rem', color: isConnected ? 'var(--color-success, #15803d)' : 'var(--color-danger, #b91c1c)', fontWeight: 600 }}>
                {isConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ border: 'none', background: 'transparent', fontSize: '1.3rem', color: 'var(--color-text-muted, #94a3b8)', cursor: 'pointer', padding: '4px' }}
          >
            ✕
          </button>
        </div>

        <WhatsAppDetailModalBody {...props} />

        <div
          style={{
            padding: '12px 16px',
            borderTop: '1px solid var(--color-border, #e2e8f0)',
            backgroundColor: 'var(--color-bg-subtle, #fafafa)',
          }}
        >
          <Button variant="secondary" onClick={onClose} style={{ width: '100%' }}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};
