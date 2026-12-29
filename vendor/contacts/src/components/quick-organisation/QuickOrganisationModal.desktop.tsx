import React from 'react';
import { Building2, X } from 'lucide-react';
import { QuickOrganisationFields } from './QuickOrganisationFields';
import { QuickOrganisationModalViewProps } from './QuickOrganisationModal.types';

export const QuickOrganisationModalDesktop: React.FC<QuickOrganisationModalViewProps> = ({
  isOpen,
  ...formProps
}) => {
  if (!isOpen) return null;

  return (
    <div
      data-testid="quick-organisation-modal"
      role="dialog"
      aria-modal="true"
      aria-label={`Quick Add ${formProps.roleLabel}`}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') {
          e.stopPropagation();
        }
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1100,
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
          maxWidth: '500px',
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
            <Building2 size={18} color="#2563eb" />
            <span>Quick Add {formProps.roleLabel}</span>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={formProps.onClose}
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: '1.25rem' }}>
          <QuickOrganisationFields {...formProps} />
        </div>
      </div>
    </div>
  );
};
