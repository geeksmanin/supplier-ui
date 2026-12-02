import React from 'react';
import { Button, Select, ImageThumbnailWithZoom } from '@geeksman/core-ui';
import { Plus, Trash2, Pencil, Eye, ExternalLink } from 'lucide-react';
import {
  DEFAULT_PACKING,
  buildPackagingKey,
  formatPackingLabel,
  type usePurchaseOrderForm,
} from '../../hooks/usePurchaseOrderForm';

export interface PurchaseOrderDesktopLinesProps {
  form: ReturnType<typeof usePurchaseOrderForm>;
}

export const PurchaseOrderDesktopLinesSection: React.FC<PurchaseOrderDesktopLinesProps> = ({ form }) => {
  const {
    items,
    variants,
    loadVariants,
    isLocked,
    qtyInputRef,
    costInputRef,
    remarksInputRef,
    draftVariantId,
    draftQty,
    setDraftQty,
    draftCost,
    setDraftCost,
    draftRemarks,
    setDraftRemarks,
    draftPackaging,
    setDraftPackaging,
    packingsList,
    handleDraftVariantChange,
    handleAddDraftItem,
    handleEditItem,
    handleRemoveItem,
    handleItemFieldChange,
    handleItemBatchChange,
    setSelectedItemForDetails,
    navigate,
  } = form;

  return (
    <>
      {!isLocked && (
        <div className="po-card">
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: '0 0 0.85rem 0', color: '#0f172a' }}>
            Add Item
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: '240px 1.5fr 1fr 1.8fr 1.1fr auto', gap: '0.85rem', alignItems: 'flex-end' }}>
            <div style={{ position: 'relative', width: '240px' }}>
              <label className="po-field-label">Variant *</label>
              <Select
                value={draftVariantId}
                onChange={(val) => { void handleDraftVariantChange(val); }}
                disabled={isLocked}
                placeholder="Type SKU or name to search..."
                clearable
                options={variants.map((v) => ({
                  value: String(v.id),
                  label: `${v.name} (${v.sku})`,
                  meta: { price: v.price, sku: v.sku, name: v.name },
                }))}
                renderOption={(opt, isSelected, isHighlighted) => {
                  const active = isSelected || isHighlighted;
                  const sku = (opt.meta?.sku as string) || opt.label.match(/\(([^)]+)\)/)?.[1] || opt.value;
                  const name = (opt.meta?.name as string) || opt.label.replace(/\s*\([^)]+\)/, '');
                  return (
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.25rem',
                        padding: '0.5rem 0.65rem',
                        width: '100%',
                        boxSizing: 'border-box',
                        backgroundColor: active ? '#eff6ff' : '#ffffff',
                        border: active ? '2px solid #2563eb' : '1px solid #e2e8f0',
                        borderRadius: '8px',
                      }}
                    >
                      <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#2563eb', fontFamily: 'monospace' }}>
                        {sku}
                      </span>
                      <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#0f172a' }}>{name}</div>
                    </div>
                  );
                }}
              />
            </div>

            <div style={{ minWidth: 0 }}>
              <label className="po-field-label">Quantity & Packaging *</label>
              <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #2563eb', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#ffffff' }}>
                <input
                  ref={qtyInputRef}
                  type="number"
                  min={1}
                  value={draftQty}
                  onChange={(e) => setDraftQty(Math.max(1, Number(e.target.value)))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      costInputRef.current?.focus();
                      costInputRef.current?.select();
                    }
                  }}
                  style={{ flex: '1 1 72px', minWidth: '64px', border: 'none', background: 'transparent', padding: '0.5rem 0.45rem', fontSize: '0.875rem', fontWeight: 700, outline: 'none' }}
                  disabled={isLocked}
                />
                <Select
                  value={draftPackaging.name}
                  onChange={(val) => {
                    const found = packingsList.find((p) => p.name === String(val));
                    if (found) setDraftPackaging(found);
                  }}
                  disabled={isLocked || packingsList.length === 0}
                  options={packingsList.map((p) => ({ value: p.name, label: formatPackingLabel(p) }))}
                  style={{ flex: '0 1 auto', minWidth: '120px', maxWidth: '160px', fontSize: '0.75rem' }}
                />
              </div>
            </div>

            <div>
              <label className="po-field-label">Unit Price (₹) *</label>
              <input
                ref={costInputRef}
                type="number"
                min={0}
                step={0.01}
                value={draftCost}
                onChange={(e) => setDraftCost(Number(e.target.value))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    remarksInputRef.current?.focus();
                  }
                }}
                className="po-input"
                disabled={isLocked}
              />
            </div>

            <div>
              <label className="po-field-label">Comments / Remarks</label>
              <input
                ref={remarksInputRef}
                type="text"
                value={draftRemarks}
                onChange={(e) => setDraftRemarks(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    void handleAddDraftItem();
                  }
                }}
                placeholder="Optional remarks"
                className="po-input"
                disabled={isLocked}
              />
            </div>

            <div style={{ padding: '0.6rem 0.75rem', backgroundColor: '#f1f5f9', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 700, color: '#2563eb', border: '1px solid #cbd5e1' }}>
              Total: ₹{(Number(draftQty || 0) * Number(draftCost || 0)).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>

            <Button type="button" variant="primary" onClick={() => { void handleAddDraftItem(); }} disabled={isLocked} style={{ padding: '0.6rem 1.25rem', height: '38px' }}>
              <Plus size={16} /> Add Item
            </Button>
          </div>
        </div>
      )}

      <div className="po-card">
        <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: '0 0 1rem 0', color: '#0f172a' }}>
          Purchase Order Items ({items.length})
        </h3>

        {items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2.5rem 1rem', borderRadius: '8px', border: '2px dashed #cbd5e1', color: '#64748b', fontSize: '0.875rem' }}>
            No items added to this Purchase Order yet.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="po-table">
              <thead>
                <tr style={{ borderBottom: '2px solid #e2e8f0', backgroundColor: '#f8fafc', color: '#475569' }}>
                  <th>#</th>
                  <th>Variant Name</th>
                  <th>SKU Code</th>
                  <th>Batch</th>
                  <th>Ordered Qty</th>
                  <th>Pass Recvd</th>
                  <th>Fail Recvd</th>
                  <th>Unit Price (₹)</th>
                  <th style={{ textAlign: 'right' }}>Line Total (₹)</th>
                  <th style={{ textAlign: 'center', width: '90px' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => (
                  <tr
                    key={item.id || `${item.variant_id}-${item.packaging_name || DEFAULT_PACKING.name}-${item.packaging_size}-${index}`}
                    onClick={() => setSelectedItemForDetails({ item, index })}
                    style={{ borderBottom: '1px solid #f1f5f9', cursor: 'pointer' }}
                  >
                    <td style={{ color: '#94a3b8', fontWeight: 600 }}>{index + 1}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div
                          onClick={(e) => {
                            if (item.variant_id) {
                              e.stopPropagation();
                              navigate(`/variants/${item.variant_id}`);
                            }
                          }}
                        >
                          <ImageThumbnailWithZoom src={item.image_url} alt={item.variant_name} size={38} zoomSize={220} rounded={8} />
                        </div>
                        <div>
                          <div
                            onClick={(e) => {
                              if (item.variant_id) {
                                e.stopPropagation();
                                navigate(`/variants/${item.variant_id}`);
                              }
                            }}
                            style={{ fontWeight: 600, color: item.variant_id ? '#2563eb' : '#0f172a', cursor: item.variant_id ? 'pointer' : 'default', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                          >
                            <span>{item.variant_name}</span>
                            {item.variant_id ? <ExternalLink size={12} /> : null}
                          </div>
                          {item.remarks && <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{item.remarks}</div>}
                        </div>
                      </div>
                    </td>
                    <td style={{ color: '#475569' }}>{item.sku_code}</td>
                    <td>
                      <input
                        type="text"
                        value={item.batch_code || ''}
                        placeholder={item.batch_code ? '' : 'Auto-assigned'}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => handleItemBatchChange(index, e.target.value)}
                        style={{ width: '110px', padding: '0.3rem 0.5rem', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 600, backgroundColor: item.batch_code ? '#f0fdf4' : '#ffffff' }}
                      />
                    </td>
                    <td>
                      {isLocked ? (
                        <span style={{ fontWeight: 700 }}>{item.pack_qty}</span>
                      ) : (
                        <input
                          type="number"
                          min={0}
                          step="any"
                          value={item.pack_qty}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => handleItemFieldChange(index, 'pack_qty', e.target.value)}
                          style={{ width: '88px', padding: '0.35rem 0.5rem', border: '1px solid #cbd5e1', borderRadius: '8px', fontWeight: 700 }}
                        />
                      )}
                    </td>
                    <td style={{ fontWeight: 700, color: '#15803d' }}>{Number(item.pass_qty_received || 0)}</td>
                    <td style={{ fontWeight: 700, color: '#b91c1c' }}>{Number(item.fail_qty_received || 0)}</td>
                    <td>
                      {isLocked ? (
                        <span>₹{Number(item.unit_cost || 0).toFixed(2)}</span>
                      ) : (
                        <input
                          type="number"
                          min={0}
                          step="0.01"
                          value={item.unit_cost}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => handleItemFieldChange(index, 'unit_cost', e.target.value)}
                          style={{ width: '110px', padding: '0.35rem 0.5rem', border: '1px solid #cbd5e1', borderRadius: '8px' }}
                        />
                      )}
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 800, color: '#2563eb' }}>
                      ₹{(item.line_total || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem' }}>
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); setSelectedItemForDetails({ item, index }); }}
                          title="View line item details"
                          style={{ background: '#eff6ff', border: '1px solid #bfdbfe', color: '#2563eb', cursor: 'pointer', padding: '0.3rem', borderRadius: '6px' }}
                        >
                          <Eye size={15} />
                        </button>
                        {!isLocked && (
                          <>
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); handleEditItem(index); }}
                              title="Edit item"
                              style={{ background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer', padding: '0.25rem' }}
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); handleRemoveItem(index); }}
                              title="Remove item"
                              style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '0.25rem' }}
                            >
                              <Trash2 size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
};
