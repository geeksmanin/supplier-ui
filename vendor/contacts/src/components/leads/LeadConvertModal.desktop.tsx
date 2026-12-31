import React from 'react';
import { Button, Input } from '@geeksman/core-ui';
import type { LeadConvertModalViewProps } from './LeadConvertModal.types';

export const LeadConvertModalDesktop: React.FC<LeadConvertModalViewProps> = ({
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
  <>
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.3)',
        backdropFilter: 'blur(4px)',
        zIndex: 9999,
      }}
      onClick={onClose}
    />

    <div
      style={{
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '560px',
        maxWidth: '90%',
        maxHeight: '90vh',
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)',
        zIndex: 10000,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        fontFamily: 'Inter, sans-serif',
      }}
    >
      <div style={{ padding: '1.5rem', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>Convert Lead to Customer</h3>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.8rem', color: '#64748b' }}>Register lead info as a customer contact and optionally create an ERP enquiry.</p>
        </div>
        <button onClick={onClose} style={{ border: 'none', background: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#64748b' }}>&times;</button>
      </div>

      <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
        <div style={{ padding: '1.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {error && (
            <div style={{ padding: '0.75rem', backgroundColor: '#fef2f2', border: '1px solid #fca5a5', borderRadius: '8px', color: '#b91c1c', fontSize: '0.85rem', fontWeight: 600 }}>
              ⚠️ {error}
            </div>
          )}

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>Customer Name (Display Name)</label>
            <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} required />
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>Email</label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>Phone</label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>Legal Business Name</label>
              <Input value={legalName} onChange={(e) => setLegalName(e.target.value)} placeholder="e.g. Acme Corp LLC" />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>Organisation / Company</label>
              <Input value={orgName} onChange={(e) => setOrgName(e.target.value)} placeholder="e.g. Acme Corp" />
            </div>
          </div>

          <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '1.25rem', marginTop: '0.5rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', fontWeight: 700, color: '#1e293b', cursor: 'pointer' }}>
              <input type="checkbox" checked={createEnquiry} onChange={(e) => setCreateEnquiry(e.target.checked)} />
              Auto-generate Sales Enquiry in ERP
            </label>

            {createEnquiry && (
              <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', backgroundColor: '#f8fafc', padding: '1rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#475569' }}>Enquiry Items</span>
                  <button type="button" onClick={onAddItem} style={{ fontSize: '0.75rem', color: '#2563eb', border: 'none', background: 'none', cursor: 'pointer', fontWeight: 600 }}>+ Add Item</button>
                </div>

                {enquiryItems.map((item, idx) => (
                  <div key={item.id || item.product_id || `enquiry_${idx}`} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <div style={{ flex: 2 }}>
                      <Input
                        placeholder="Product ID"
                        value={item.product_id}
                        onChange={(e) => onItemChange(idx, 'product_id', e.target.value)}
                        required={createEnquiry}
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <Input
                        type="number"
                        placeholder="Qty"
                        value={String(item.quantity)}
                        onChange={(e) => onItemChange(idx, 'quantity', parseFloat(e.target.value) || 0)}
                        required={createEnquiry}
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <Input
                        placeholder="UOM (e.g. PCS)"
                        value={item.uom}
                        onChange={(e) => onItemChange(idx, 'uom', e.target.value)}
                      />
                    </div>
                    {enquiryItems.length > 1 && (
                      <button type="button" onClick={() => onRemoveItem(idx)} style={{ border: 'none', background: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '1rem', padding: '0.25rem' }}>
                        &times;
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', backgroundColor: '#f8fafc' }}>
          <Button variant="secondary" type="button" onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button variant="primary" type="submit" disabled={submitting}>
            Convert &amp; De-duplicate
          </Button>
        </div>
      </form>
    </div>
  </>
);
