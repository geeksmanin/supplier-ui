import React, { useState } from 'react';
import { Button, Input, apiClient } from '@geeksman/core-ui';
import { QuickCreateCustomerModalProps } from './QuickCreateCustomerModal.types';
import { Building2, X } from 'lucide-react';

export const QuickCreateCustomerModalMobile: React.FC<QuickCreateCustomerModalProps> = ({
  isOpen,
  onClose,
  onCreated,
}) => {
  const [name, setName] = useState('');
  const [gstin, setGstin] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      setSaving(true);
      const res = await apiClient.post('/contacts/organisations', {
        name: name.trim(),
        code: name.toUpperCase().replace(/\s+/g, '-').slice(0, 20),
        tax_number: gstin.trim().toUpperCase(),
        gstin: gstin.trim().toUpperCase(),
        phone: phone.trim(),
        email: email.trim(),
      });
      if (res.data?.data) {
        onCreated(res.data.data);
        setName('');
        setGstin('');
        setPhone('');
        setEmail('');
        onClose();
      }
    } catch (err) {
      console.error('Failed to create customer', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.6)',
        backdropFilter: 'blur(4px)',
        zIndex: 99999,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
      }}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '24px 24px 0 0',
          width: '100%',
          maxHeight: '85vh',
          overflowY: 'auto',
          boxShadow: '0 -10px 25px rgba(0, 0, 0, 0.15)',
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box',
          paddingBottom: 'env(safe-area-inset-bottom, 1rem)',
        }}
      >
        <div style={{ width: '36px', height: '4px', backgroundColor: '#cbd5e1', borderRadius: '9999px', margin: '0.65rem auto 0.25rem auto' }} />

        <div style={{ padding: '0.75rem 1.25rem', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Building2 size={18} style={{ color: '#2563eb' }} />
            <span style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>Create Customer</span>
          </div>
          <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '1rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>
              Customer / Organisation Name <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <Input
              required
              placeholder="e.g. Apex HealthCare Ltd"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{ height: '40px', fontSize: '0.86rem' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>
              GSTIN (Optional)
            </label>
            <Input
              placeholder="27AAAAA0000A1Z5"
              value={gstin}
              onChange={(e) => setGstin(e.target.value.toUpperCase())}
              style={{ height: '40px', fontSize: '0.86rem' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>
                Phone
              </label>
              <Input
                placeholder="+91 9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                style={{ height: '40px', fontSize: '0.86rem' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>
                Email
              </label>
              <Input
                placeholder="billing@apex.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ height: '40px', fontSize: '0.86rem' }}
              />
            </div>
          </div>

          <Button type="submit" variant="primary" disabled={saving || !name.trim()} style={{ height: '44px', fontSize: '0.88rem', fontWeight: 700, marginTop: '0.5rem' }}>
            {saving ? 'Creating...' : 'Save & Select Customer'}
          </Button>
        </form>
      </div>
    </div>
  );
};
