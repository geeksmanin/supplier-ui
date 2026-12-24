import React from 'react';
import { X, UserPlus } from 'lucide-react';
import { QuickCustomerFields } from './QuickCustomerFields';
import { QuickCustomerModalViewProps } from './QuickCustomerModal.types';

export const QuickCustomerModalDesktop: React.FC<QuickCustomerModalViewProps> = ({
  isOpen,
  ...formProps
}) => {
  if (!isOpen) return null;

  return (
    <div
      data-testid="pos-quick-customer-modal"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        backgroundColor: 'rgba(15, 23, 42, 0.55)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '480px',
          backgroundColor: '#ffffff',
          borderRadius: '14px',
          boxShadow: '0 20px 45px rgba(15, 23, 42, 0.25)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '1rem 1.25rem',
            borderBottom: '1px solid #e2e8f0',
            backgroundColor: '#f8fafc',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, color: '#0f172a' }}>
            <UserPlus size={18} color="#2563eb" />
            <span>{formProps.gstRegistered ? 'New GST Customer (Organisation)' : 'Walk-In Customer Details'}</span>
          </div>
          <button
            type="button"
            onClick={formProps.onClose}
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: '1.25rem' }}>
          <QuickCustomerFields {...formProps} />
        </div>
      </div>
    </div>
  );
};
