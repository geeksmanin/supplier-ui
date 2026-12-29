import React from 'react';
import { SpinnerIcon, ImageIcon } from '@geeksman/core-ui';
import { Item360RenderProps, formatLedgerDirectionLabel } from './Item360View.types';
import { item360DesktopStyles as s } from './Item360View.styles';

export const Item360ViewDesktop: React.FC<Item360RenderProps> = ({
  item,
  onClose,
  loading,
  catalogueDetail,
  hubInventory,
  ledgerEntries,
  skuStr,
  variantName,
}) => (
  <>
    <div onClick={onClose} style={s.backdrop} />
    <div style={s.panel}>
      <div style={s.header}>
        <div>
          <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#3b82f6', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Inventory Item 360° Intelligence
          </span>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a', margin: '4px 0 0 0' }}>{variantName}</h2>
          <span style={{ fontSize: '0.78rem', color: '#64748b' }}>SKU: {skuStr}</span>
        </div>
        <button onClick={onClose} style={s.closeBtn}>&times;</button>
      </div>

      <div style={s.scrollContent}>
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '5rem 0', color: '#3b82f6' }}>
            <SpinnerIcon size={36} />
          </div>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: '180px 1fr', gap: '1rem', alignItems: 'start' }}>
              <div style={s.imageBox}>
                {catalogueDetail?.image_paths?.[0] || catalogueDetail?.imagePaths?.[0] ? (
                  <img
                    src={catalogueDetail?.image_paths?.[0] || catalogueDetail?.imagePaths?.[0]}
                    alt="Product visual"
                    style={{ maxHeight: '130px', maxWidth: '100%', objectFit: 'contain', borderRadius: '8px' }}
                  />
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                    <ImageIcon size={28} color="#94a3b8" />
                    <span style={{ fontSize: '0.65rem', color: '#94a3b8', textAlign: 'center' }}>No image</span>
                  </div>
                )}
              </div>

              <div style={{ ...s.card, display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem', fontSize: '0.85rem' }}>
                  <div>
                    <span style={s.statLabel}>MRP Price</span>
                    <strong style={{ fontSize: '1rem', color: '#0f172a' }}>₹{catalogueDetail?.mrp ?? catalogueDetail?.mrp_price ?? '—'}</strong>
                  </div>
                  <div>
                    <span style={s.statLabel}>Sale Price</span>
                    <strong style={{ fontSize: '1rem', color: '#16a34a' }}>₹{catalogueDetail?.salePrice ?? catalogueDetail?.sale_price ?? '—'}</strong>
                  </div>
                  {catalogueDetail?.weight != null && (
                    <div>
                      <span style={s.statLabel}>Weight</span>
                      <strong>{catalogueDetail.weight} g</strong>
                    </div>
                  )}
                  {catalogueDetail?.hsn != null && catalogueDetail.hsn !== '' && (
                    <div>
                      <span style={s.statLabel}>HSN Code</span>
                      <strong style={{ fontFamily: 'monospace' }}>{catalogueDetail.hsn}</strong>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div style={s.card}>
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
                  <div style={s.statBox}>
                    <span style={s.statLabel}>On Hand</span>
                    <strong style={{ fontSize: '1rem', color: '#1e293b' }}>{hubInventory.on_hand_quantity}</strong>
                  </div>
                  <div style={s.statBox}>
                    <span style={s.statLabel}>Reserved</span>
                    <strong style={{ fontSize: '1rem', color: '#d97706' }}>{hubInventory.reserved_quantity}</strong>
                  </div>
                  <div style={s.statBox}>
                    <span style={s.statLabel}>Incoming</span>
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

            <div style={s.card}>
              <span style={s.cardTitle}>Catalogue Details</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.85rem' }}>
                {item.description || catalogueDetail?.description ? (
                  <div>
                    <span style={s.statLabel}>Description</span>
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

            <div style={s.card}>
              <span style={s.cardTitle}>Recent Ledger Entries</span>
              {ledgerEntries.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  {ledgerEntries.map((row) => (
                    <div key={row.id} style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '0.25rem', borderBottom: '1px dashed #f1f5f9', paddingBottom: '0.5rem', fontSize: '0.8rem' }}>
                      <div>
                        <span style={{ fontWeight: 700, color: '#0f172a', display: 'block' }}>{formatLedgerDirectionLabel(row.transaction_type)}</span>
                        <span style={{ color: '#64748b' }}>Qty: {row.prev_qty} → {row.after_qty} &nbsp;|&nbsp; QC: {row.qc_status}</span>
                      </div>
                      <span style={{ color: '#94a3b8', fontSize: '0.7rem', textAlign: 'right', alignSelf: 'start' }}>
                        {new Date(row.created_at).toLocaleDateString()}
                      </span>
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

    <style>{`@keyframes slideInRight360 { from { transform: translateX(100%); } to { transform: translateX(0); } }`}</style>
  </>
);
