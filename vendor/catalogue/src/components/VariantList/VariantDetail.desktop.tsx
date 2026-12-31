import React from 'react';
import { Button, ConfirmModal, Loader } from '@geeksman/core-ui';
import { Edit2, Trash2, ArrowLeft, Package, CheckCircle2, XCircle } from 'lucide-react';
import type { VariantDetailDesktopProps } from './VariantDetail.types';
import { variantDetailStyles as s } from './VariantDetail.styles';

export type { VariantDetailDesktopProps } from './VariantDetail.types';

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
    return <Loader fullscreen message="Loading variant details..." />;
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

  return (
    <div style={s.page}>
      <div style={s.headerBar}>
        <div style={s.headerLeft}>
          <button type="button" onClick={handleBack} style={s.backBtn}>
            <ArrowLeft size={18} />
          </button>
          <div style={s.titleWrap}>
            <div style={s.titleRow}>
              <h1 style={s.title}>{variant.name}</h1>
              {variant.sku_code && <span style={s.skuBadge}>{variant.sku_code}</span>}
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
            <p style={s.productIdText}>Product ID: {variant.product_id || '-'}</p>
          </div>
        </div>

        <div style={s.headerActions}>
          <Button variant="ghost" onClick={() => setShowDeleteConfirm(true)} style={s.deleteBtn}>
            <Trash2 size={16} />
            Delete
          </Button>
          <Button variant="primary" onClick={handleEdit} style={s.editBtn}>
            <Edit2 size={16} />
            Edit Variant
          </Button>
        </div>
      </div>

      <div style={s.bodyGrid}>
        <div style={s.column}>
          <div style={s.card}>
            <div style={s.mediaBox}>
              {activeImage ? (
                <img src={resolveMediaUrl(activeImage)} alt={variant.name} style={s.mediaImg} />
              ) : (
                <Package size={64} color="#94a3b8" />
              )}
            </div>

            {variant.image_paths && variant.image_paths.length > 1 && (
              <div style={s.thumbStrip}>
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
                    <img src={resolveMediaUrl(img)} alt={`Thumb ${idx}`} style={s.thumbImg} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={s.card}>
            <h3 style={s.cardTitle}>Option Attributes</h3>
            {variant.attributes && variant.attributes.length > 0 ? (
              <div style={s.attrList}>
                {variant.attributes.map((attr: any, idx: number) => (
                  <div key={idx} style={s.attrRow}>
                    <span style={s.attrName}>
                      {attr.attribute_name || `Attribute #${attr.attribute_id}`}
                    </span>
                    <span style={s.attrVal}>{attr.value || attr.attribute_value_id}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p style={s.emptyText}>No attributes assigned.</p>
            )}
          </div>
        </div>

        <div style={s.column}>
          <div style={s.card}>
            <h3 style={s.cardTitle}>Specifications & Properties</h3>

            <div style={s.grid3}>
              <div>
                <div style={s.label}>Weight</div>
                <div style={s.value}>{variant.weight ? `${variant.weight} kg` : '-'}</div>
              </div>
              <div>
                <div style={s.label}>Dimensions</div>
                <div style={s.value}>{variant.dimensions || '-'}</div>
              </div>
              <div>
                <div style={s.label}>Barcodes</div>
                <div style={s.value}>
                  {variant.barcodes && variant.barcodes.length > 0 ? variant.barcodes.join(', ') : '-'}
                </div>
              </div>
            </div>

            {variant.description && (
              <div style={s.descWrap}>
                <div style={s.label}>Description</div>
                <div dangerouslySetInnerHTML={{ __html: variant.description }} style={s.descBody} />
              </div>
            )}
          </div>

          <div style={s.card}>
            <h3 style={s.cardTitle}>Pricing & Tracking Configuration</h3>

            <div style={s.grid3}>
              <div>
                <div style={s.label}>Maximum Retail Price (MRP)</div>
                <div style={{ ...s.value, fontSize: '1.1rem', color: '#1e293b' }}>
                  {variant.mrp ? `₹${variant.mrp.toLocaleString('en-IN')}` : '-'}
                </div>
              </div>
              <div>
                <div style={s.label}>Sale Price</div>
                <div style={{ ...s.value, fontSize: '1.1rem', color: '#2563eb' }}>
                  {variant.sale_price ? `₹${variant.sale_price.toLocaleString('en-IN')}` : '-'}
                </div>
              </div>
              <div>
                <div style={s.label}>Pricelist Managed</div>
                <div style={s.value}>{variant.is_pricelist_managed ? 'Yes' : 'No'}</div>
              </div>
            </div>

            <div style={s.grid4}>
              <div style={s.checkRow}>
                {variant.is_batch_tracking_enabled ? (
                  <CheckCircle2 size={16} color="#16a34a" />
                ) : (
                  <XCircle size={16} color="#94a3b8" />
                )}
                <span style={s.checkLabel}>Batch Tracking</span>
              </div>

              {variant.is_batch_tracking_enabled && (
                <div style={s.checkRow}>
                  {(variant as any).is_expiry_enabled ? (
                    <CheckCircle2 size={16} color="#16a34a" />
                  ) : (
                    <XCircle size={16} color="#94a3b8" />
                  )}
                  <span style={s.checkLabel}>Expiry Tracking</span>
                </div>
              )}

              <div style={s.checkRow}>
                {variant.is_serial_tracking_enabled ? (
                  <CheckCircle2 size={16} color="#16a34a" />
                ) : (
                  <XCircle size={16} color="#94a3b8" />
                )}
                <span style={s.checkLabel}>Serial Tracking</span>
              </div>

              <div>
                <div style={s.label}>Min Order Qty</div>
                <div style={s.value}>{variant.min_order_quantity || 0}</div>
              </div>

              <div>
                <div style={s.label}>Order Multiple</div>
                <div style={s.value}>{variant.order_multiple || 1}</div>
              </div>
            </div>
          </div>

          {variant.packings && variant.packings.length > 0 && (
            <div style={s.card}>
              <h3 style={s.cardTitle}>Packaging Units Override</h3>
              <table style={s.table}>
                <thead>
                  <tr style={s.theadRow}>
                    <th style={s.th}>Unit Name</th>
                    <th style={s.th}>Size</th>
                    <th style={s.th}>Default</th>
                    <th style={s.th}>Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {variant.packings.map((pkg: any, idx: number) => (
                    <tr key={idx} style={s.tbodyRow}>
                      <td style={s.tdBold}>{pkg.name}</td>
                      <td style={s.td}>{pkg.size}</td>
                      <td style={s.td}>{pkg.is_default ? '✓ Yes' : 'No'}</td>
                      <td style={s.tdMuted}>{pkg.remarks || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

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
