import React, { useState, useEffect } from 'react';

const DelayBackdrop: React.FC<{ onClick: () => void; style: React.CSSProperties }> = ({ onClick, style }) => {
  const [active, setActive] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setActive(true), 400);
    return () => clearTimeout(t);
  }, []);
  return <div style={style} onClick={() => active && onClick()} />;
};

export interface Item360RenderProps {
  item: any;
  onClose: () => void;
  loading: boolean;
  catalogueDetail: any;
  hubInventory: any;
  ledgerEntries: any[];
  skuStr: string;
  variantName: string;
}

export const formatLedgerDirectionLabel = (transactionType: string | undefined | null): string => {
  const lower = String(transactionType || '').toLowerCase();
  if (lower === 'add') return 'IN';
  if (lower === 'subtract') return 'OUT';
  return String(transactionType || '').toUpperCase();
};

export const Item360ViewMobile: React.FC<Item360RenderProps> = ({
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
      <DelayBackdrop
        onClick={onClose}
        style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(15,23,42,0.6)',
          backdropFilter: 'blur(4px)',
          zIndex: 1000
        }}
      />

      {/* Bottom Sheet */}
      <div
        style={{
          position: 'fixed',
          bottom: 0, left: 0, right: 0,
          top: '8%',
          backgroundColor: '#f8fafc',
          borderTopLeftRadius: '24px',
          borderTopRightRadius: '24px',
          padding: '1.25rem 1rem 80px 1rem',
          zIndex: 1001,
          boxShadow: '0 -10px 25px rgba(0,0,0,0.15)',
          display: 'flex',
          flexDirection: 'column',
          overflowY: 'auto',
          animation: 'slideUp360 0.25s ease-out'
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem', marginBottom: '1rem' }}>
          <div>
            <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#3b82f6', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Inventory Item 360° Intelligence</span>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', margin: '4px 0 0 0' }}>{variantName}</h2>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>SKU: {skuStr}</span>
          </div>
          <button
            onClick={onClose}
            style={{
              width: '28px', height: '28px', borderRadius: '50%',
              backgroundColor: '#ef4444', border: 'none', fontSize: '1.35rem',
              color: '#ffffff', cursor: 'pointer', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 2px 6px rgba(239,68,68,0.35)', padding: 0, flexShrink: 0
            }}
          >
            &times;
          </button>
        </div>

        {loading ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '4rem 0' }}>
            <svg style={{ animation: 'spin360 1s linear infinite', color: '#3b82f6', marginBottom: '0.75rem' }} width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
              <circle cx="12" cy="12" r="10" stroke="rgba(59,130,246,0.2)" />
              <path d="M12 2 A10 10 0 0 1 22 12" />
            </svg>
            <span style={{ fontSize: '0.85rem', color: '#64748b' }}>Loading stock intelligence...</span>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

            {/* Images & Metadata */}
            <div style={{ backgroundColor: '#ffffff', padding: '1rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
              {catalogueDetail?.image_paths?.[0] || catalogueDetail?.imagePaths?.[0] ? (
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem', backgroundColor: '#f8fafc', padding: '0.5rem', borderRadius: '12px' }}>
                  <img
                    src={catalogueDetail?.image_paths?.[0] || catalogueDetail?.imagePaths?.[0]}
                    alt="Product visual"
                    style={{ maxHeight: '160px', maxWidth: '100%', objectFit: 'contain', borderRadius: '8px' }}
                  />
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100px', backgroundColor: '#f1f5f9', borderRadius: '12px', marginBottom: '1rem', border: '1px dashed #cbd5e1' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <polyline points="21 15 16 10 5 21" />
                  </svg>
                  <span style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '4px' }}>No catalogue images resolved</span>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', fontSize: '0.8rem' }}>
                <div>
                  <span style={{ display: 'block', color: '#64748b', fontSize: '0.65rem' }}>MRP Price</span>
                  <strong style={{ fontSize: '0.9rem', color: '#0f172a' }}>₹{catalogueDetail?.mrp ?? catalogueDetail?.mrp_price ?? '—'}</strong>
                </div>
                <div>
                  <span style={{ display: 'block', color: '#64748b', fontSize: '0.65rem' }}>Sale Price</span>
                  <strong style={{ fontSize: '0.9rem', color: '#16a34a' }}>₹{catalogueDetail?.salePrice ?? catalogueDetail?.sale_price ?? '—'}</strong>
                </div>
                {catalogueDetail?.weight != null && (
                  <div>
                    <span style={{ display: 'block', color: '#64748b', fontSize: '0.65rem' }}>Item Weight</span>
                    <strong>{catalogueDetail.weight} g</strong>
                  </div>
                )}
                {catalogueDetail?.hsn != null && catalogueDetail.hsn !== '' && (
                  <div>
                    <span style={{ display: 'block', color: '#64748b', fontSize: '0.65rem' }}>HSN Code</span>
                    <strong>{catalogueDetail.hsn}</strong>
                  </div>
                )}
              </div>
            </div>

            {/* Stock Quantities */}
            <div style={{ backgroundColor: '#ffffff', padding: '1rem', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem' }}>
                <span style={{ fontWeight: 700, color: '#1e293b', fontSize: '0.85rem' }}>Stock Quantities</span>
                {hubInventory && (catalogueDetail?.salePrice ?? catalogueDetail?.sale_price) && (
                  <span style={{ fontSize: '0.725rem', backgroundColor: '#ebf2ff', color: '#2563eb', padding: '3px 8px', borderRadius: '6px', fontWeight: 700 }}>
                    Valued: ₹{(hubInventory.on_hand_quantity || 0) * (catalogueDetail.salePrice ?? catalogueDetail.sale_price)}
                  </span>
                )}
              </div>
              {hubInventory ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', fontSize: '0.75rem', textAlign: 'center' }}>
                  <div style={{ backgroundColor: '#f8fafc', padding: '6px', borderRadius: '8px' }}>
                    <span style={{ display: 'block', color: '#64748b', fontSize: '0.625rem' }}>On Hand</span>
                    <strong style={{ fontSize: '0.85rem', color: '#1e293b' }}>{hubInventory.on_hand_quantity}</strong>
                  </div>
                  <div style={{ backgroundColor: '#f8fafc', padding: '6px', borderRadius: '8px' }}>
                    <span style={{ display: 'block', color: '#64748b', fontSize: '0.625rem' }}>Reserved</span>
                    <strong style={{ fontSize: '0.85rem', color: '#d97706' }}>{hubInventory.reserved_quantity}</strong>
                  </div>
                  <div style={{ backgroundColor: '#f8fafc', padding: '6px', borderRadius: '8px' }}>
                    <span style={{ display: 'block', color: '#64748b', fontSize: '0.625rem' }}>Incoming</span>
                    <strong style={{ fontSize: '0.85rem', color: '#6366f1' }}>{hubInventory.incoming_quantity}</strong>
                  </div>
                  <div style={{ backgroundColor: '#f0fdf4', padding: '6px', borderRadius: '8px' }}>
                    <span style={{ display: 'block', color: '#166534', fontSize: '0.625rem' }}>Pass Available</span>
                    <strong style={{ fontSize: '0.85rem', color: '#16a34a' }}>{hubInventory.pass_available_quantity}</strong>
                  </div>
                  <div style={{ backgroundColor: '#fef2f2', padding: '6px', borderRadius: '8px' }}>
                    <span style={{ display: 'block', color: '#991b1b', fontSize: '0.625rem' }}>Fail Available</span>
                    <strong style={{ fontSize: '0.85rem', color: '#dc2626' }}>{hubInventory.fail_available_quantity}</strong>
                  </div>
                </div>
              ) : (
                <span style={{ fontSize: '0.8rem', color: '#64748b', fontStyle: 'italic', textAlign: 'center', padding: '0.5rem 0' }}>No hub stock recorded.</span>
              )}
            </div>

            {/* Catalogue Details */}
            <div style={{ backgroundColor: '#ffffff', padding: '1rem', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.8rem' }}>
              <span style={{ fontWeight: 700, color: '#1e293b', fontSize: '0.85rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem', marginBottom: '0.25rem' }}>Catalogue Details</span>
              {item.description || catalogueDetail?.description ? (
                <div>
                  <span style={{ color: '#64748b', fontSize: '0.675rem', display: 'block' }}>Description</span>
                  <p style={{ margin: '2px 0 0 0', color: '#334155', lineHeight: '1.3' }}>{item.description || catalogueDetail?.description}</p>
                </div>
              ) : null}
              {catalogueDetail?.packings?.length > 0 && (
                <div style={{ marginTop: '0.25rem' }}>
                  <span style={{ color: '#64748b', fontSize: '0.675rem', display: 'block', marginBottom: '2px' }}>Standard Packings</span>
                  <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                    {catalogueDetail.packings.map((pkg: any, idx: number) => (
                      <span key={idx} style={{ fontSize: '0.65rem', backgroundColor: '#f1f5f9', color: '#334155', padding: '2px 8px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                        {pkg.name || 'Box'} ({pkg.size || 1}) {pkg.is_default && '⭐'}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Recent Ledger Entries */}
            <div style={{ backgroundColor: '#ffffff', padding: '1rem', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <span style={{ fontWeight: 700, color: '#1e293b', fontSize: '0.85rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem', marginBottom: '0.25rem' }}>Recent Ledger Entries</span>
              {ledgerEntries.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  {ledgerEntries.map((row) => (
                    <div key={row.id} style={{ display: 'flex', flexDirection: 'column', borderBottom: '1px dashed #f1f5f9', paddingBottom: '0.5rem', fontSize: '0.75rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontWeight: 700, color: '#0f172a' }}>
                          {formatLedgerDirectionLabel(row.transaction_type)}
                        </span>
                        <span style={{ color: '#94a3b8', fontSize: '0.65rem' }}>{new Date(row.created_at).toLocaleDateString()}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', marginTop: '2px' }}>
                        <span>Qty: {row.prev_qty} → {row.after_qty}</span>
                        <span>QC: {row.qc_status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <span style={{ fontSize: '0.8rem', color: '#64748b', fontStyle: 'italic', textAlign: 'center', padding: '0.5rem 0' }}>No recent stock ledger entries.</span>
              )}
            </div>

          </div>
        )}
      </div>

      <style>{`
        @keyframes slideUp360 {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        @keyframes spin360 {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </>
  );
};
