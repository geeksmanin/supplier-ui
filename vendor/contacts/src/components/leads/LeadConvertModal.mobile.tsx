import React from 'react';
import { Button, Input, MobileBottomBanner } from '@geeksman/core-ui';
import type { LeadConvertModalViewProps } from './LeadConvertModal.types';

export const LeadConvertModalMobile: React.FC<LeadConvertModalViewProps> = ({
  onClose,
  displayName,
  setDisplayName,
  legalName,
  setLegalName,
  email,
  setEmail,
  phone,
  setPhone,
  orgName,
  setOrgName,
  createEnquiry,
  setCreateEnquiry,
  enquiryItems,
  submitting,
  error,
  onAddItem,
  onRemoveItem,
  onItemChange,
  onSubmit,
}) => (
  <MobileBottomBanner isOpen onClose={onClose} title="Convert Lead to Customer">
    <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', paddingBottom: '1rem' }}>
      {error && (
        <div style={{ padding: '0.75rem', backgroundColor: '#fef2f2', border: '1px solid #fca5a5', borderRadius: '8px', color: '#b91c1c', fontSize: '0.85rem', fontWeight: 600 }}>
          ⚠️ {error}
        </div>
      )}

      <div>
        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>Customer Name (Display Name)</label>
        <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} required />
      </div>

      <div>
        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>Email</label>
        <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>

      <div>
        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>Phone</label>
        <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
      </div>

      <div>
        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>Legal Business Name</label>
        <Input value={legalName} onChange={(e) => setLegalName(e.target.value)} placeholder="e.g. Acme Corp LLC" />
      </div>

      <div>
        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>Organisation / Company</label>
        <Input value={orgName} onChange={(e) => setOrgName(e.target.value)} placeholder="e.g. Acme Corp" />
      </div>

      <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '1rem' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', fontWeight: 700, color: '#1e293b', cursor: 'pointer' }}>
          <input type="checkbox" checked={createEnquiry} onChange={(e) => setCreateEnquiry(e.target.checked)} />
          Auto-generate Sales Enquiry in ERP
        </label>

        {createEnquiry && (
          <div style={{ marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', backgroundColor: '#f8fafc', padding: '0.75rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#475569' }}>Enquiry Items</span>
              <button type="button" onClick={onAddItem} style={{ fontSize: '0.75rem', color: '#2563eb', border: 'none', background: 'none', cursor: 'pointer', fontWeight: 600 }}>+ Add Item</button>
            </div>

            {enquiryItems.map((item, idx) => (
              <div key={item.id || item.product_id || `enquiry_${idx}`} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', paddingBottom: '0.5rem', borderBottom: '1px solid #e2e8f0' }}>
                <Input
                  placeholder="Product ID"
                  value={item.product_id}
                  onChange={(e) => onItemChange(idx, 'product_id', e.target.value)}
                  required={createEnquiry}
                />
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <Input
                    type="number"
                    placeholder="Qty"
                    value={String(item.quantity)}
                    onChange={(e) => onItemChange(idx, 'quantity', parseFloat(e.target.value) || 0)}
                    required={createEnquiry}
                  />
                  <Input
                    placeholder="UOM (e.g. PCS)"
                    value={item.uom}
                    onChange={(e) => onItemChange(idx, 'uom', e.target.value)}
                  />
                  {enquiryItems.length > 1 && (
                    <button type="button" onClick={() => onRemoveItem(idx)} style={{ border: 'none', background: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '1.1rem', padding: '0.25rem' }}>
                      &times;
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', paddingTop: '0.5rem' }}>
        <Button variant="secondary" type="button" onClick={onClose} disabled={submitting} style={{ flex: 1 }}>Cancel</Button>
        <Button variant="primary" type="submit" disabled={submitting} style={{ flex: 1 }}>
          Convert &amp; De-duplicate
        </Button>
      </div>
    </form>
  </MobileBottomBanner>
);
