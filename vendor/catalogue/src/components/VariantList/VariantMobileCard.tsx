import React from 'react';
import type { VariantItem } from './VariantList.types';
import { ProductAvatarThumb } from '../ProductAvatarThumb';

export interface VariantMobileCardProps {
  variant: VariantItem;
  onSelect: () => void;
}

export const VariantMobileCard: React.FC<VariantMobileCardProps> = ({ variant: v, onSelect }) => {
  return (
    <div
      onClick={onSelect}
      style={{
        padding: '1rem',
        backgroundColor: 'var(--color-surface)',
        borderRadius: '14px',
        border: '1px solid var(--color-border)',
        boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
        cursor: 'pointer',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '0.4rem' }}>
        <ProductAvatarThumb
          src={(v.imagePaths && v.imagePaths[0]) || ''}
          name={v.name}
          size={38}
          testId={`variant-avatar-${v.id}`}
        />
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '0.2rem' }}>
            <span style={{ fontWeight: 800, fontFamily: 'monospace', color: 'var(--color-primary)', fontSize: '0.85rem' }}>
              {v.sku || '-'}
            </span>
            <span style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--color-text-primary)' }}>
              {v.salePrice ? `₹${Number(v.salePrice).toLocaleString('en-IN')}` : '-'}
            </span>
          </div>
          <div
            style={{
              fontWeight: 700,
              fontSize: '0.95rem',
              color: 'var(--color-text-primary)',
              lineHeight: 1.4,
            }}
          >
            {v.name}
          </div>
        </div>
      </div>

      {v.barcodes && v.barcodes.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', marginBottom: v.attributes && v.attributes.length > 0 ? '0.4rem' : 0 }}>
          {v.barcodes.map((code, bIdx) => (
            <span
              key={bIdx}
              style={{
                fontSize: '0.7rem',
                fontFamily: 'monospace',
                padding: '0.1rem 0.4rem',
                backgroundColor: 'var(--color-bg-subtle)',
                border: '1px solid var(--color-border)',
                borderRadius: '4px',
                color: 'var(--color-text-secondary)',
              }}
            >
              🏷️ {code}
            </span>
          ))}
        </div>
      )}

      {v.attributes && v.attributes.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
          {(v.attributes || []).map((attr) => (
            <span
              key={attr.attributeId}
              style={{
                fontSize: '0.72rem',
                padding: '0.15rem 0.45rem',
                backgroundColor: 'var(--color-bg-subtle)',
                borderRadius: '6px',
                color: 'var(--color-text-secondary)',
                fontWeight: 500,
              }}
            >
              <strong>{attr.attributeName}:</strong> {attr.value}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
