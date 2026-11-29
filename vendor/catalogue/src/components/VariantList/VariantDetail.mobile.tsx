import React from 'react';
import { Button, ConfirmModal } from '@geeksman/core-ui';
import { Edit2, Trash2, ArrowLeft, Package } from 'lucide-react';
import { VariantDetailDesktopProps } from './VariantDetail.desktop';

export const VariantDetailMobile: React.FC<VariantDetailDesktopProps> = ({
  variant,
  loading,
  activeImage,
  showDeleteConfirm,
  setShowDeleteConfirm,
  deleting,
  handleBack,
  handleEdit,
  handleDelete,
  resolveMediaUrl,
}) => {
  if (loading) {
    return (
      <div style={{ padding: '2rem', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <div style={{ color: '#64748b', fontSize: '0.85rem' }}>Loading variant...</div>
      </div>
    );
  }

  if (!variant) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <h2 style={{ fontSize: '1rem', color: '#1e293b' }}>Variant not found</h2>
        <Button variant="ghost" onClick={handleBack} style={{ marginTop: '1rem' }}>
          Back to Variants
        </Button>
      </div>
    );
  }

  const cardStyle: React.CSSProperties = {
    backgroundColor: '#ffffff',
    borderRadius: '10px',
    border: '1px solid #e2e8f0',
    padding: '1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  };

  const labelStyle: React.CSSProperties = {
    fontSize: '0.72rem',
    fontWeight: 600,
    color: '#64748b',
    textTransform: 'uppercase',
  };

  const valueStyle: React.CSSProperties = {
    fontSize: '0.85rem',
    fontWeight: 600,
    color: '#0f172a',
  };

  return (
    <div
      style={{
        width: '100%',
        minHeight: '100vh',
        backgroundColor: '#f8fafc',
        fontFamily: 'Inter, system-ui, sans-serif',
        display: 'flex',
        flexDirection: 'column',
        paddingBottom: '80px',
      }}
    >
      {/* MOBILE TOP BAR */}
      <div
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          backgroundColor: '#ffffff',
          borderBottom: '1px solid #e2e8f0',
          padding: '0.75rem 1rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
        }}
      >
        <button
          type="button"
          onClick={handleBack}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '32px',
            height: '32px',
            borderRadius: '6px',
            border: '1px solid #e2e8f0',
            backgroundColor: '#f8fafc',
            cursor: 'pointer',
            color: '#475569',
          }}
        >
          <ArrowLeft size={16} />
        </button>
        <div style={{ flex: 1, overflow: 'hidden' }}>
          <h1 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {variant.name}
          </h1>
        </div>
      </div>

      {/* CONTENT */}
      <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* IMAGE */}
        <div
          style={{
            width: '100%',
            height: '220px',
            borderRadius: '10px',
            backgroundColor: '#f1f5f9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          {activeImage ? (
            <img
              src={resolveMediaUrl(activeImage)}
              alt={variant.name}
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          ) : (
            <Package size={48} color="#94a3b8" />
          )}
        </div>

        {/* DETAILS */}
        <div style={cardStyle}>
          <div>
            <div style={labelStyle}>SKU Code</div>
            <div style={{ ...valueStyle, fontFamily: 'monospace' }}>{variant.sku_code || '-'}</div>
          </div>
          <div>
            <div style={labelStyle}>Pricing</div>
            <div style={{ ...valueStyle, color: '#2563eb' }}>
              {variant.sale_price ? `₹${variant.sale_price.toLocaleString('en-IN')}` : '-'}
              {variant.mrp && (
                <span style={{ fontSize: '0.75rem', color: '#94a3b8', marginLeft: '6px', textDecoration: 'line-through' }}>
                  ₹{variant.mrp.toLocaleString('en-IN')}
                </span>
              )}
            </div>
          </div>
          <div>
            <div style={labelStyle}>Barcodes</div>
            <div style={valueStyle}>
              {variant.barcodes && variant.barcodes.length > 0 ? variant.barcodes.join(', ') : '-'}
            </div>
          </div>
          {variant.description && (
            <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '0.5rem', marginTop: '0.2rem' }}>
              <div style={labelStyle}>Description</div>
              <div
                dangerouslySetInnerHTML={{ __html: variant.description }}
                style={{ fontSize: '0.82rem', color: '#334155', lineHeight: 1.5, marginTop: '0.2rem' }}
              />
            </div>
          )}
        </div>

        {/* ATTRIBUTES */}
        {variant.attributes && variant.attributes.length > 0 && (
          <div style={cardStyle}>
            <h3 style={{ margin: 0, fontSize: '0.85rem', fontWeight: 700, color: '#0f172a' }}>
              Attributes
            </h3>
            {variant.attributes.map((attr: any, idx: number) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                <span style={{ color: '#64748b' }}>{attr.attribute_name || `Attr #${attr.attribute_id}`}</span>
                <span style={{ fontWeight: 700, color: '#1e293b' }}>{attr.value || attr.attribute_value_id}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* MOBILE STICKY BOTTOM BAR */}
      <div
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          backgroundColor: '#ffffff',
          borderTop: '1px solid #e2e8f0',
          padding: '0.75rem 1rem',
          display: 'flex',
          gap: '0.75rem',
          boxShadow: '0 -2px 10px rgba(0,0,0,0.05)',
        }}
      >
        <Button
          variant="ghost"
          onClick={() => setShowDeleteConfirm(true)}
          style={{ flex: 1, color: '#ef4444' }}
        >
          <Trash2 size={16} />
        </Button>
        <Button
          variant="primary"
          onClick={handleEdit}
          style={{
            flex: 3,
            backgroundColor: '#2563eb',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
          }}
        >
          <Edit2 size={16} />
          Edit Variant
        </Button>
      </div>

      {/* CONFIRM DELETE MODAL */}
      <ConfirmModal
        isOpen={showDeleteConfirm}
        title="Delete Variant"
        message={`Are you sure you want to delete "${variant.name}"?`}
        confirmText={deleting ? 'Deleting...' : 'Delete'}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteConfirm(false)}
      />
    </div>
  );
};
