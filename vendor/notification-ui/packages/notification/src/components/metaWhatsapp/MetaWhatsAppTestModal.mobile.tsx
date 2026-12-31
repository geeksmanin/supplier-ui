import React from 'react';
import {
  MetaWhatsAppTestFormBodyProps,
  MetaWhatsAppTestFormBody,
} from './MetaWhatsAppTestFormBody';

export const MetaWhatsAppTestModalMobile: React.FC<MetaWhatsAppTestFormBodyProps> = (props) => {
  const { onClose } = props;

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
            padding: '14px 16px',
            borderBottom: '1px solid var(--color-border, #e2e8f0)',
            backgroundColor: 'var(--color-bg-subtle, #fafafa)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>
            🚀 Send Test WhatsApp Message
          </h2>
          <button
            type="button"
            onClick={onClose}
            style={{ border: 'none', background: 'transparent', fontSize: '1.2rem', color: '#64748b', cursor: 'pointer', padding: '4px' }}
          >
            ✕
          </button>
        </div>

        <div style={{ padding: '16px', overflowY: 'auto', flex: 1 }}>
          <MetaWhatsAppTestFormBody {...props} />
        </div>
      </div>
    </div>
  );
};
