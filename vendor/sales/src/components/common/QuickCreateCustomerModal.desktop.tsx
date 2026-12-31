import React from 'react';
import { Button, Input } from '@geeksman/core-ui';
import { QuickCreateCustomerModalViewProps } from './QuickCreateCustomerModal.types';
import { Building2, X } from 'lucide-react';

export const QuickCreateCustomerModalDesktop: React.FC<QuickCreateCustomerModalViewProps> = ({
  isOpen,
  onClose,
  name,
  setName,
  gstin,
  setGstin,
  phone,
  setPhone,
  email,
  setEmail,
  saving,
  onSubmit,
}) => {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        backgroundColor: 'rgba(15, 23, 42, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          width: '100%',
          maxWidth: '460px',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
          overflow: 'hidden',
        }}
      >
        <div style={{ padding: '0.85rem 1.25rem', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#f8fafc' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Building2 size={16} style={{ color: '#2563eb' }} />
            <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>Quick Create Customer</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={onSubmit} style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>
              Customer / Organisation Name <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <Input
              required
              placeholder="e.g. Apex HealthCare Ltd"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{ height: '34px', fontSize: '0.82rem' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>
              GSTIN (Optional)
            </label>
            <Input
              placeholder="27AAAAA0000A1Z5"
              value={gstin}
              onChange={(e) => setGstin(e.target.value.toUpperCase())}
              style={{ height: '34px', fontSize: '0.82rem' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>
                Phone
              </label>
              <Input
                placeholder="+91 9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                style={{ height: '34px', fontSize: '0.82rem' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>
                Email
              </label>
              <Input
                placeholder="billing@apex.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ height: '34px', fontSize: '0.82rem' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.5rem', paddingTop: '0.75rem', borderTop: '1px solid #f1f5f9' }}>
            <Button type="button" variant="secondary" onClick={onClose} style={{ height: '32px', fontSize: '0.78rem' }}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={saving || !name.trim()} style={{ height: '32px', fontSize: '0.78rem' }}>
              {saving ? 'Creating...' : 'Save & Select Customer'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
