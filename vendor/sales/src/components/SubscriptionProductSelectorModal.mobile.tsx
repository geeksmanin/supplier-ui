import React from 'react';
import { Button, Select, MobileBottomBanner } from '@geeksman/core-ui';
import { Sparkles } from 'lucide-react';
import type { SubscriptionProductSelectorViewProps } from './SubscriptionProductSelectorModal.types';

const DURATION_OPTIONS = [
  { label: '1M', months: 1 },
  { label: '3M', months: 3 },
  { label: '6M', months: 6 },
  { label: '1Y', months: 12 },
  { label: '2Y', months: 24 },
  { label: '3Y', months: 36 },
];

export const SubscriptionProductSelectorModalMobile: React.FC<SubscriptionProductSelectorViewProps> = ({
  isOpen,
  onClose,
  loading,
  products,
  selectedProduct,
  availableVariants,
  selectedProductId,
  selectedVariantId,
  licenseNumber,
  setLicenseNumber,
  durationMonths,
  setDurationMonths,
  unitPrice,
  setUnitPrice,
  quantity,
  setQuantity,
  onGenerateLicense,
  onProductChange,
  onVariantChange,
  onConfirmSelection,
}) => (
  <MobileBottomBanner
    isOpen={isOpen}
    onClose={onClose}
    title="Select Subscription Product"
    subtitle="Configure plan, license key & duration"
  >
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '0.25rem 0 1rem' }}>
      <div>
        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 800, color: '#334155', marginBottom: '0.35rem' }}>
          Subscription Product *
        </label>
        <Select
          value={selectedProductId}
          onChange={val => onProductChange(val)}
          disabled={loading}
          options={products.map(p => ({
            value: p.id,
            label: `${p.name} (${p.code || 'SUB'})`,
          }))}
        />
      </div>

      {availableVariants.length > 0 && (
        <div>
          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 800, color: '#334155', marginBottom: '0.35rem' }}>
            Plan Edition / Tier *
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
            {availableVariants.map((v: any) => {
              const isSelected = String(v.id) === String(selectedVariantId);
              const price = v.retail_price || v.selling_price || selectedProduct?.retail_price || 0;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => onVariantChange(String(v.id))}
                  style={{
                    padding: '0.55rem 0.65rem',
                    borderRadius: '10px',
                    border: isSelected ? '2px solid #2563eb' : '1px solid #cbd5e1',
                    backgroundColor: isSelected ? '#eff6ff' : '#ffffff',
                    color: isSelected ? '#1d4ed8' : '#334155',
                    textAlign: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ fontSize: '0.8rem', fontWeight: 800 }}>{v.name || v.label || 'Standard'}</div>
                  <div style={{ fontSize: '0.72rem', color: isSelected ? '#2563eb' : '#64748b', marginTop: '2px', fontWeight: 700 }}>
                    ₹{Number(price).toLocaleString('en-IN')}/yr
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div>
        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 800, color: '#334155', marginBottom: '0.35rem' }}>
          Duration
        </label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.45rem' }}>
          {DURATION_OPTIONS.map(d => (
            <button
              key={d.months}
              type="button"
              onClick={() => setDurationMonths(d.months)}
              style={{
                padding: '0.45rem',
                borderRadius: '8px',
                border: durationMonths === d.months ? '2px solid #2563eb' : '1px solid #cbd5e1',
                backgroundColor: durationMonths === d.months ? '#eff6ff' : '#ffffff',
                color: durationMonths === d.months ? '#1d4ed8' : '#334155',
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
          <label style={{ fontSize: '0.78rem', fontWeight: 800, color: '#334155' }}>License Key / Serial</label>
          <button
            type="button"
            onClick={onGenerateLicense}
            style={{ background: 'none', border: 'none', color: '#2563eb', fontSize: '0.7rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '2px' }}
          >
            <Sparkles size={10} /> Auto
          </button>
        </div>
        <input
          type="text"
          value={licenseNumber}
          onChange={e => setLicenseNumber(e.target.value.toUpperCase())}
          style={{
            width: '100%',
            height: '36px',
            padding: '0 0.65rem',
            borderRadius: '7px',
            border: '1px solid #cbd5e1',
            fontSize: '0.82rem',
            fontFamily: 'monospace',
            fontWeight: 700,
            boxSizing: 'border-box',
          }}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 800, color: '#334155', marginBottom: '0.25rem' }}>
            Licenses (Qty)
          </label>
          <input
            type="number"
            min={1}
            value={quantity}
            onChange={e => setQuantity(Math.max(1, Number(e.target.value)))}
            style={{ width: '100%', height: '36px', padding: '0 0.65rem', borderRadius: '7px', border: '1px solid #cbd5e1', fontSize: '0.85rem', fontWeight: 800, boxSizing: 'border-box' }}
          />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 800, color: '#334155', marginBottom: '0.25rem' }}>
            Unit Rate (₹/yr)
          </label>
          <input
            type="number"
            value={unitPrice}
            onChange={e => setUnitPrice(Number(e.target.value))}
            style={{ width: '100%', height: '36px', padding: '0 0.65rem', borderRadius: '7px', border: '1px solid #cbd5e1', fontSize: '0.85rem', fontWeight: 800, boxSizing: 'border-box' }}
          />
        </div>
      </div>

      <div style={{
        backgroundColor: '#f8fafc',
        border: '1px solid #e2e8f0',
        borderRadius: '10px',
        padding: '0.85rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <div>
          <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Est. Subtotal ({durationMonths}m)</div>
          <div style={{ fontSize: '1.05rem', fontWeight: 900, color: '#16a34a' }}>
            ₹{Number(unitPrice * quantity * (durationMonths / 12)).toLocaleString('en-IN')}
          </div>
        </div>
        <Button variant="primary" onClick={onConfirmSelection}>
          Confirm
        </Button>
      </div>
    </div>
  </MobileBottomBanner>
);
