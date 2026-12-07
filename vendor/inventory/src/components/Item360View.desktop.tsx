import React from 'react';
import { Item360RenderProps, formatLedgerDirectionLabel } from './Item360View.mobile';

export const Item360ViewDesktop: React.FC<Item360RenderProps> = ({
  item,
  onClose,
  loading,
  catalogueDetail,
  hubInventory,
  ledgerEntries,
  skuStr,
  variantName
}) => {
  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(15,23,42,0.45)',
          backdropFilter: 'blur(3px)',
          zIndex: 1000
        }}
      />

      {/* Right-side Panel */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          width: '520px',
          backgroundColor: '#f8fafc',
          zIndex: 1001,
          boxShadow: '-8px 0 40px rgba(0,0,0,0.12)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          animation: 'slideInRight360 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
      >
        {/* Panel Header */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '1.25rem 1.5rem',
          borderBottom: '1px solid #e2e8f0',
          backgroundColor: '#ffffff'
        }}>
          <div>
            <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#3b82f6', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Inventory Item 360° Intelligence
            </span>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a', margin: '4px 0 2px 0' }}>{variantName}</h2>
            <span style={{ fontSize: '0.75rem', color: '#64748b', fontFamily: 'monospace' }}>SKU: {skuStr}</span>
          </div>
          <button
            onClick={onClose}
            style={{
              width: '32px', height: '32px', borderRadius: '50%',
              backgroundColor: '#ef4444', border: 'none', fontSize: '1.4rem',
              color: '#ffffff', cursor: 'pointer', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(239,68,68,0.35)', padding: 0, flexShrink: 0
            }}
          >
            &times;
          </button>
        </div>

        {/* Scrollable Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '5rem 0' }}>
              <svg style={{ animation: 'spin360 1s linear infinite', color: '#3b82f6', marginBottom: '0.75rem' }} width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                <circle cx="12" cy="12" r="10" stroke="rgba(59,130,246,0.2)" />
                <path d="M12 2 A10 10 0 0 1 22 12" />
              </svg>
              <span style={{ fontSize: '0.9rem', color: '#64748b' }}>Loading stock intelligence...</span>
            </div>
          ) : (
            <>
              {/* Top row: Image + Pricing side by side */}
              <div style={{ display: 'grid', gridTemplateColumns: '180px 1fr', gap: '1rem', alignItems: 'start' }}>
                {/* Image */}
                <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '140px' }}>
                  {catalogueDetail?.image_paths?.[0] || catalogueDetail?.imagePaths?.[0] ? (
                    <img
                      src={catalogueDetail?.image_paths?.[0] || catalogueDetail?.imagePaths?.[0]}
                      alt="Product visual"
                      style={{ maxHeight: '130px', maxWidth: '100%', objectFit: 'contain', borderRadius: '8px' }}
                    />
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                        <circle cx="8.5" cy="8.5" r="1.5" />
                        <polyline points="21 15 16 10 5 21" />
                      </svg>
                      <span style={{ fontSize: '0.65rem', color: '#94a3b8', textAlign: 'center' }}>No image</span>
                    </div>
                  )}
                </div>

                {/* Pricing & metadata */}
                <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem', fontSize: '0.85rem' }}>
                    <div>
                      <span style={{ display: 'block', color: '#64748b', fontSize: '0.7rem' }}>MRP Price</span>
                      <strong style={{ fontSize: '1rem', color: '#0f172a' }}>₹{catalogueDetail?.mrp ?? catalogueDetail?.mrp_price ?? '—'}</strong>
                    </div>
                    <div>
                      <span style={{ display: 'block', color: '#64748b', fontSize: '0.7rem' }}>Sale Price</span>
                      <strong style={{ fontSize: '1rem', color: '#16a34a' }}>₹{catalogueDetail?.salePrice ?? catalogueDetail?.sale_price ?? '—'}</strong>
                    </div>
                    {catalogueDetail?.weight != null && (
                      <div>
                        <span style={{ display: 'block', color: '#64748b', fontSize: '0.7rem' }}>Weight</span>
                        <strong>{catalogueDetail.weight} g</strong>
                      </div>
                    )}
                    {catalogueDetail?.hsn != null && catalogueDetail.hsn !== '' && (
                      <div>
                        <span style={{ display: 'block', color: '#64748b', fontSize: '0.7rem' }}>HSN Code</span>
                        <strong style={{ fontFamily: 'monospace' }}>{catalogueDetail.hsn}</strong>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Stock Quantities */}
              <div style={{ backgroundColor: '#ffffff', padding: '1rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem' }}>
                  <span style={{ fontWeight: 700, color: '#1e293b', fontSize: '0.9rem' }}>Stock Quantities</span>
                  {hubInventory && (catalogueDetail?.salePrice ?? catalogueDetail?.sale_price) && (
                    <span style={{ fontSize: '0.75rem', backgroundColor: '#ebf2ff', color: '#2563eb', padding: '3px 10px', borderRadius: '6px', fontWeight: 700 }}>
                      Valued: ₹{(hubInventory.on_hand_quantity || 0) * (catalogueDetail.salePrice ?? catalogueDetail.sale_price)}
                    </span>
                  )}
                </div>
                {hubInventory ? (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '0.5rem', fontSize: '0.8rem', textAlign: 'center' }}>
                    <div style={{ backgroundColor: '#f8fafc', padding: '8px 4px', borderRadius: '8px' }}>
                      <span style={{ display: 'block', color: '#64748b', fontSize: '0.65rem' }}>On Hand</span>
                      <strong style={{ fontSize: '1rem', color: '#1e293b' }}>{hubInventory.on_hand_quantity}</strong>
                    </div>
                    <div style={{ backgroundColor: '#f8fafc', padding: '8px 4px', borderRadius: '8px' }}>
                      <span style={{ display: 'block', color: '#64748b', fontSize: '0.65rem' }}>Reserved</span>
                      <strong style={{ fontSize: '1rem', color: '#d97706' }}>{hubInventory.reserved_quantity}</strong>
                    </div>
                    <div style={{ backgroundColor: '#f8fafc', padding: '8px 4px', borderRadius: '8px' }}>
                      <span style={{ display: 'block', color: '#64748b', fontSize: '0.65rem' }}>Incoming</span>
                      <strong style={{ fontSize: '1rem', color: '#6366f1' }}>{hubInventory.incoming_quantity}</strong>
                    </div>
                    <div style={{ backgroundColor: '#f0fdf4', padding: '8px 4px', borderRadius: '8px' }}>
                      <span style={{ display: 'block', color: '#166534', fontSize: '0.65rem' }}>Pass Avail.</span>
                      <strong style={{ fontSize: '1rem', color: '#16a34a' }}>{hubInventory.pass_available_quantity}</strong>
                    </div>
                    <div style={{ backgroundColor: '#fef2f2', padding: '8px 4px', borderRadius: '8px' }}>
                      <span style={{ display: 'block', color: '#991b1b', fontSize: '0.65rem' }}>Fail Avail.</span>
                      <strong style={{ fontSize: '1rem', color: '#dc2626' }}>{hubInventory.fail_available_quantity}</strong>
                    </div>
                  </div>
                ) : (
                  <span style={{ fontSize: '0.85rem', color: '#64748b', fontStyle: 'italic' }}>No hub stock recorded.</span>
                )}
              </div>

              {/* Catalogue Details */}
              <div style={{ backgroundColor: '#ffffff', padding: '1rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <span style={{ fontWeight: 700, color: '#1e293b', fontSize: '0.9rem', display: 'block', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem', marginBottom: '0.75rem' }}>Catalogue Details</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.85rem' }}>
                  {item.description || catalogueDetail?.description ? (
                    <div>
                      <span style={{ color: '#64748b', fontSize: '0.7rem', display: 'block' }}>Description</span>
                      <p style={{ margin: '2px 0 0 0', color: '#334155', lineHeight: '1.4' }}>{item.description || catalogueDetail?.description}</p>
                    </div>
                  ) : (
                    <span style={{ color: '#94a3b8', fontStyle: 'italic', fontSize: '0.8rem' }}>No description available.</span>
                  )}
                  {catalogueDetail?.packings?.length > 0 && (
                    <div>
                      <span style={{ color: '#64748b', fontSize: '0.7rem', display: 'block', marginBottom: '4px' }}>Standard Packings</span>
                      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                        {catalogueDetail.packings.map((pkg: any, idx: number) => (
                          <span key={idx} style={{ fontSize: '0.7rem', backgroundColor: '#f1f5f9', color: '#334155', padding: '3px 10px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                            {pkg.name || 'Box'} ({pkg.size || 1}) {pkg.is_default && '⭐'}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Ledger Entries */}
              <div style={{ backgroundColor: '#ffffff', padding: '1rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <span style={{ fontWeight: 700, color: '#1e293b', fontSize: '0.9rem', display: 'block', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem', marginBottom: '0.75rem' }}>Recent Ledger Entries</span>
                {ledgerEntries.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    {ledgerEntries.map((row) => (
                      <div key={row.id} style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '0.25rem', borderBottom: '1px dashed #f1f5f9', paddingBottom: '0.5rem', fontSize: '0.8rem' }}>
                        <div>
                          <span style={{ fontWeight: 700, color: '#0f172a', display: 'block' }}>
                            {formatLedgerDirectionLabel(row.transaction_type)}
                          </span>
                          <span style={{ color: '#64748b' }}>Qty: {row.prev_qty} → {row.after_qty} &nbsp;|&nbsp; QC: {row.qc_status}</span>
                        </div>
                        <span style={{ color: '#94a3b8', fontSize: '0.7rem', textAlign: 'right', alignSelf: 'start' }}>{new Date(row.created_at).toLocaleDateString()}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <span style={{ fontSize: '0.85rem', color: '#64748b', fontStyle: 'italic' }}>No recent stock ledger entries.</span>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <style>{`
        @keyframes slideInRight360 {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        @keyframes spin360 {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </>
  );
};
