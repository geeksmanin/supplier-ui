import React from 'react';
import { Button, Select } from '@geeksman/core-ui';

export interface VariantMobileFilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  selectedProduct: string;
  setSelectedProduct?: (val: string) => void;
  selectedAttribute: string;
  setSelectedAttribute?: (val: string) => void;
  productsList: { id: string; name: string }[];
  attributesList: { id: number; name: string }[];
  onReset: () => void;
}

export const VariantMobileFilterDrawer: React.FC<VariantMobileFilterDrawerProps> = ({
  isOpen,
  onClose,
  selectedProduct,
  setSelectedProduct,
  selectedAttribute,
  setSelectedAttribute,
  productsList,
  attributesList,
  onReset,
}) => {
  if (!isOpen) return null;

  return (
    <>
      <div
        style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(2px)', zIndex: 1000 }}
        onClick={onClose}
      />
      <div
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: 'var(--color-surface)',
          borderRadius: '24px 24px 0 0',
          padding: '1.5rem',
          zIndex: 1001,
          boxShadow: '0 -10px 40px rgba(0,0,0,0.2)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          maxHeight: '80vh',
          overflowY: 'auto',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.75rem' }}>
          <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-text-primary)' }}>Filter Variants</h3>
          <button onClick={onClose} style={{ border: 'none', background: 'none', fontSize: '1.2rem', cursor: 'pointer', color: 'var(--color-text-muted)' }}>✕</button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {setSelectedProduct && (
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: '0.3rem' }}>Product</label>
              <Select
                value={selectedProduct}
                onChange={(val) => setSelectedProduct(String(val))}
                placeholder="All Products"
                options={[
                  { value: '', label: 'All Products' },
                  ...productsList.map((p) => ({ value: p.id, label: p.name })),
                ]}
              />
            </div>
          )}

          {setSelectedAttribute && (
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: '0.3rem' }}>Attribute</label>
              <Select
                value={selectedAttribute}
                onChange={(val) => setSelectedAttribute(String(val))}
                placeholder="All Attributes"
                options={[
                  { value: '', label: 'All Attributes' },
                  ...attributesList.map((a) => ({ value: String(a.id), label: a.name })),
                ]}
              />
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
          <Button
            variant="ghost"
            onClick={() => {
              onReset();
              onClose();
            }}
            style={{ flex: 1 }}
          >
            Reset
          </Button>
          <Button onClick={onClose} style={{ flex: 1, backgroundColor: 'var(--color-primary)', color: 'var(--color-on-primary)' }}>
            Apply Filters
          </Button>
        </div>
      </div>
    </>
  );
};
