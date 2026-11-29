import React from 'react';
import { Button, ConfirmModal } from '@geeksman/core-ui';
import { Edit2, Trash2, ArrowLeft, Package, CheckCircle2, XCircle } from 'lucide-react';

export interface VariantDetailDesktopProps {
  variant: any | null;
  loading: boolean;
  activeImage: string;
  setActiveImage: (img: string) => void;
  showDeleteConfirm: boolean;
  setShowDeleteConfirm: (show: boolean) => void;
  deleting: boolean;
  handleBack: () => void;
  handleEdit: () => void;
  handleDelete: () => Promise<void>;
  resolveMediaUrl: (path: string) => string;
}

export const VariantDetailDesktop: React.FC<VariantDetailDesktopProps> = ({
  variant,
  loading,
  activeImage,
  setActiveImage,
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
        <div style={{ color: '#64748b', fontSize: '0.9rem' }}>Loading variant details...</div>
      </div>
    );
  }

  if (!variant) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center' }}>
        <h2 style={{ fontSize: '1.2rem', color: '#1e293b' }}>Variant not found</h2>
        <Button variant="ghost" onClick={handleBack} style={{ marginTop: '1rem' }}>
          Back to Variants
        </Button>
      </div>
    );
  }

  const cardStyle: React.CSSProperties = {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
    padding: '1.5rem',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  };

  const labelStyle: React.CSSProperties = {
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    marginBottom: '0.2rem',
  };

  const valueStyle: React.CSSProperties = {
    fontSize: '0.9rem',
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
      }}
    >
      {/* HEADER BAR */}
      <div
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          backgroundColor: '#ffffff',
          borderBottom: '1px solid #e2e8f0',
          padding: '0.875rem 2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button
            type="button"
            onClick={handleBack}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '36px',
              height: '36px',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              backgroundColor: '#f8fafc',
              cursor: 'pointer',
              color: '#475569',
            }}
          >
            <ArrowLeft size={18} />
          </button>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <h1 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', wordBreak: 'break-word' }}>
                {variant.name}
              </h1>
              {variant.sku_code && (
                <span
                  style={{
                    backgroundColor: '#eff6ff',
                    color: '#2563eb',
                    padding: '2px 8px',
                    borderRadius: '6px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    fontFamily: 'monospace',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {variant.sku_code}
                </span>
              )}
              <span
                style={{
                  backgroundColor: variant.status === 'Active' ? '#ecfdf5' : '#fef2f2',
                  color: variant.status === 'Active' ? '#15803d' : '#ef4444',
                  padding: '2px 8px',
                  borderRadius: '6px',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                }}
              >
                {variant.status || 'Active'}
              </span>
            </div>
            <p style={{ margin: '2px 0 0 0', fontSize: '0.78rem', color: '#64748b' }}>
              Product ID: {variant.product_id || '-'}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
          <Button
            variant="ghost"
            onClick={() => setShowDeleteConfirm(true)}
            style={{ color: '#ef4444', display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap', flexShrink: 0 }}
          >
            <Trash2 size={16} />
            Delete
          </Button>
          <Button
            variant="primary"
            onClick={handleEdit}
            style={{
              backgroundColor: '#2563eb',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              whiteSpace: 'nowrap',
              flexShrink: 0,
              minWidth: 'max-content',
            }}
          >
            <Edit2 size={16} />
            Edit Variant
          </Button>
        </div>
      </div>

      {/* CONTENT BODY */}
      <div
        style={{
          width: '100%',
          padding: '1.5rem 2rem',
          display: 'grid',
          gridTemplateColumns: '380px 1fr',
          gap: '1.5rem',
          boxSizing: 'border-box',
        }}
      >
        {/* LEFT COLUMN: MEDIA GALLERY & ATTRIBUTES */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* MEDIA VIEWER */}
          <div style={cardStyle}>
            <div
              style={{
                width: '100%',
                height: '280px',
                borderRadius: '8px',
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
                <Package size={64} color="#94a3b8" />
              )}
            </div>

            {variant.image_paths && variant.image_paths.length > 1 && (
              <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
                {variant.image_paths.map((img: string, idx: number) => (
                  <div
                    key={idx}
                    onClick={() => setActiveImage(img)}
                    style={{
                      width: '56px',
                      height: '56px',
                      borderRadius: '6px',
                      border: `2px solid ${activeImage === img ? '#2563eb' : '#e2e8f0'}`,
                      overflow: 'hidden',
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    <img
                      src={resolveMediaUrl(img)}
                      alt={`Thumb ${idx}`}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ATTRIBUTES LIST */}
          <div style={cardStyle}>
            <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>
              Option Attributes
            </h3>
            {variant.attributes && variant.attributes.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {variant.attributes.map((attr: any, idx: number) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.5rem 0.75rem',
                      borderRadius: '6px',
                      backgroundColor: '#f8fafc',
                      border: '1px solid #e2e8f0',
                    }}
                  >
                    <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#475569' }}>
                      {attr.attribute_name || `Attribute #${attr.attribute_id}`}
                    </span>
                    <span
                      style={{
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        color: '#1e293b',
                        backgroundColor: '#e2e8f0',
                        padding: '2px 8px',
                        borderRadius: '4px',
                      }}
                    >
                      {attr.value || attr.attribute_value_id}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ margin: 0, fontSize: '0.8rem', color: '#94a3b8' }}>No attributes assigned.</p>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: DETAILS CARDS */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* GENERAL INFO */}
          <div style={cardStyle}>
            <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>
              Specifications & Properties
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
              <div>
                <div style={labelStyle}>Weight</div>
                <div style={valueStyle}>{variant.weight ? `${variant.weight} kg` : '-'}</div>
              </div>
              <div>
                <div style={labelStyle}>Dimensions</div>
                <div style={valueStyle}>{variant.dimensions || '-'}</div>
              </div>
              <div>
                <div style={labelStyle}>Barcodes</div>
                <div style={valueStyle}>
                  {variant.barcodes && variant.barcodes.length > 0 ? variant.barcodes.join(', ') : '-'}
                </div>
              </div>
            </div>

            {variant.description && (
              <div style={{ marginTop: '0.5rem' }}>
                <div style={labelStyle}>Description</div>
                <div
                  dangerouslySetInnerHTML={{ __html: variant.description }}
                  style={{ margin: 0, fontSize: '0.85rem', color: '#334155', lineHeight: 1.6 }}
                />
              </div>
            )}
          </div>

          {/* PRICING & INVENTORY */}
          <div style={cardStyle}>
            <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>
              Pricing & Tracking Configuration
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
              <div>
                <div style={labelStyle}>Maximum Retail Price (MRP)</div>
                <div style={{ ...valueStyle, fontSize: '1.1rem', color: '#1e293b' }}>
                  {variant.mrp ? `₹${variant.mrp.toLocaleString('en-IN')}` : '-'}
                </div>
              </div>
              <div>
                <div style={labelStyle}>Sale Price</div>
                <div style={{ ...valueStyle, fontSize: '1.1rem', color: '#2563eb' }}>
                  {variant.sale_price ? `₹${variant.sale_price.toLocaleString('en-IN')}` : '-'}
                </div>
              </div>
              <div>
                <div style={labelStyle}>Pricelist Managed</div>
                <div style={valueStyle}>{variant.is_pricelist_managed ? 'Yes' : 'No'}</div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginTop: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                {variant.is_batch_tracking_enabled ? (
                  <CheckCircle2 size={16} color="#16a34a" />
                ) : (
                  <XCircle size={16} color="#94a3b8" />
                )}
                <span style={{ fontSize: '0.8rem', color: '#334155' }}>Batch Tracking</span>
              </div>

              {variant.is_batch_tracking_enabled && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {(variant as any).is_expiry_enabled ? (
                    <CheckCircle2 size={16} color="#16a34a" />
                  ) : (
                    <XCircle size={16} color="#94a3b8" />
                  )}
                  <span style={{ fontSize: '0.8rem', color: '#334155' }}>Expiry Tracking</span>
                </div>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                {variant.is_serial_tracking_enabled ? (
                  <CheckCircle2 size={16} color="#16a34a" />
                ) : (
                  <XCircle size={16} color="#94a3b8" />
                )}
                <span style={{ fontSize: '0.8rem', color: '#334155' }}>Serial Tracking</span>
              </div>

              <div>
                <div style={labelStyle}>Min Order Qty</div>
                <div style={valueStyle}>{variant.min_order_quantity || 0}</div>
              </div>

              <div>
                <div style={labelStyle}>Order Multiple</div>
                <div style={valueStyle}>{variant.order_multiple || 1}</div>
              </div>
            </div>
          </div>

          {/* PACKAGINGS TABLE */}
          {variant.packings && variant.packings.length > 0 && (
            <div style={cardStyle}>
              <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>
                Packaging Units Override
              </h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left' }}>
                    <th style={{ padding: '0.5rem 0.75rem' }}>Unit Name</th>
                    <th style={{ padding: '0.5rem 0.75rem' }}>Size</th>
                    <th style={{ padding: '0.5rem 0.75rem' }}>Default</th>
                    <th style={{ padding: '0.5rem 0.75rem' }}>Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {variant.packings.map((pkg: any, idx: number) => (
                    <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '0.5rem 0.75rem', fontWeight: 600 }}>{pkg.name}</td>
                      <td style={{ padding: '0.5rem 0.75rem' }}>{pkg.size}</td>
                      <td style={{ padding: '0.5rem 0.75rem' }}>{pkg.is_default ? '✓ Yes' : 'No'}</td>
                      <td style={{ padding: '0.5rem 0.75rem', color: '#64748b' }}>{pkg.remarks || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* CONFIRM DELETE MODAL */}
      <ConfirmModal
        isOpen={showDeleteConfirm}
        title="Delete Variant"
        message={`Are you sure you want to delete "${variant.name}"? This action cannot be undone.`}
        confirmText={deleting ? 'Deleting...' : 'Delete'}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteConfirm(false)}
      />
    </div>
  );
};
