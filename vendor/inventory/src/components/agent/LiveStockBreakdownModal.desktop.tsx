import React from 'react';
import {
  X,
  RefreshCw,
  Truck,
  ShieldCheck,
  Lock,
  AlertOctagon,
  ArrowRightLeft,
  Plus,
  Minus,
  CheckCircle2,
  Warehouse,
} from 'lucide-react';
import { LiveStockBreakdownModalProps, StockAreaItem } from './LiveStockBreakdownModal.types';

export const LiveStockBreakdownModalDesktop: React.FC<LiveStockBreakdownModalProps> = ({
  isOpen,
  onClose,
  product,
  breakdown,
  isLoading = false,
  onRefresh,
  onStockIn,
  onStockOut,
  onStockTransfer,
}) => {
  if (!isOpen || !product) return null;

  const unit = (product as any).unit || (product as any).base_unit || product.unit_name || 'Units';
  const itemName = product.variant_name || `Item #${product.variant_id}`;
  const sku = product.sku_code || 'N/A';

  const storageQty = breakdown?.storage ?? 0;
  const gateQty = breakdown?.gate_entry ?? 0;
  const qcQty = breakdown?.qc_quarantine ?? 0;
  const reservedQty = breakdown?.reserved ?? 0;
  const damagedQty = breakdown?.damaged ?? 0;
  const totalQty = breakdown?.total_stock ?? (storageQty + gateQty + qcQty + reservedQty + damagedQty);

  const catBatches = breakdown?.category_batches || {};
  const locationsList = Object.values(breakdown?.locations || {});
  const getLocationsForRole = (roleKey: string) => {
    return locationsList.filter((loc) => {
      const r = (loc.role || '').toLowerCase();
      if (roleKey === 'storage') return r === 'storage' || r === 'sellable_storage' || (!r && roleKey === 'storage');
      if (roleKey === 'gate') return r === 'gate' || r === 'gate_entry';
      if (roleKey === 'qc') return r === 'qc' || r === 'qc_quarantine' || r === 'qc_inspection';
      if (roleKey === 'reserved') return r === 'reserved' || r === 'reserved_storage';
      if (roleKey === 'damaged') return r === 'damaged' || r === 'damaged_scrap';
      return false;
    });
  };

  const areas: StockAreaItem[] = [
    {
      id: 'storage',
      title: 'Available (Storage)',
      description: 'Sellable & dispatchable balance',
      quantity: storageQty,
      color: '#059669',
      bg: '#ECFDF5',
      border: '#A7F3D0',
      icon: <CheckCircle2 size={18} color="#059669" />,
      batches: catBatches['storage'] || catBatches['STORAGE'] || [],
      childLocations: getLocationsForRole('storage'),
    },
    {
      id: 'gate',
      title: 'Gate Dock (Inward)',
      description: 'Awaiting QC or putaway',
      quantity: gateQty,
      color: '#2563EB',
      bg: '#EFF6FF',
      border: '#BFDBFE',
      icon: <Truck size={18} color="#2563EB" />,
      batches: catBatches['gate'] || catBatches['gate_entry'] || catBatches['GATE_ENTRY'] || [],
      childLocations: getLocationsForRole('gate'),
    },
    {
      id: 'qc',
      title: 'QC Quarantine',
      description: 'Undergoing quality inspection',
      quantity: qcQty,
      color: '#D97706',
      bg: '#FFFBEB',
      border: '#FDE68A',
      icon: <ShieldCheck size={18} color="#D97706" />,
      batches: catBatches['qc'] || catBatches['qc_quarantine'] || catBatches['QC_QUARANTINE'] || [],
      childLocations: getLocationsForRole('qc'),
    },
    {
      id: 'reserved',
      title: 'Reserved',
      description: 'Allocated to committed orders',
      quantity: reservedQty,
      color: '#7C3AED',
      bg: '#F5F3FF',
      border: '#DDD6FE',
      icon: <Lock size={18} color="#7C3AED" />,
      batches: catBatches['reserved'] || catBatches['RESERVED'] || [],
      childLocations: getLocationsForRole('reserved'),
    },
    {
      id: 'damaged',
      title: 'Damaged / Scrap',
      description: 'Defective or pending return',
      quantity: damagedQty,
      color: '#DC2626',
      bg: '#FEF2F2',
      border: '#FECACA',
      icon: <AlertOctagon size={18} color="#DC2626" />,
      batches: catBatches['damaged'] || catBatches['DAMAGED'] || [],
      childLocations: getLocationsForRole('damaged'),
    },
  ];

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(4px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        boxSizing: 'border-box',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 520,
          maxHeight: '90vh',
          backgroundColor: '#FFFFFF',
          borderRadius: 16,
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          animation: 'fadeInScale 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: '#F8FAFC',
          }}
        >
          <div style={{ minWidth: 0, flex: 1, paddingRight: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
              <Warehouse size={18} color="#0F766E" />
              <h3
                style={{
                  margin: 0,
                  fontSize: 16,
                  fontWeight: 700,
                  color: '#0F172A',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                Live Stock Breakdown
              </h3>
            </div>
            <div
              style={{
                fontSize: 12,
                color: '#64748B',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {itemName} • <span style={{ fontFamily: 'monospace' }}>SKU: {sku}</span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                disabled={isLoading}
                title="Refresh Live Breakdown"
                style={{
                  border: 'none',
                  background: 'transparent',
                  padding: 6,
                  borderRadius: 6,
                  cursor: isLoading ? 'default' : 'pointer',
                  color: '#64748B',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <RefreshCw size={16} className={isLoading ? 'stock-spin' : undefined} />
              </button>
            )}
            <button
              type="button"
              data-testid="live-stock-breakdown-close-btn"
              onClick={onClose}
              title="Close"
              style={{
                border: 'none',
                background: 'transparent',
                padding: 6,
                borderRadius: 6,
                cursor: 'pointer',
                color: '#64748B',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div
          style={{
            padding: '16px 20px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          {/* Total Stock Banner */}
          <div
            style={{
              padding: '14px 16px',
              backgroundColor: '#0F766E',
              borderRadius: 12,
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 2px 4px rgba(15, 118, 105, 0.2)',
            }}
          >
            <div>
              <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.8, opacity: 0.9 }}>
                Total Physical Stock
              </div>
              <div style={{ fontSize: 12, opacity: 0.75, marginTop: 2 }}>
                Across all bins & warehouse stages
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 22, fontWeight: 800, lineHeight: 1.1 }}>
                {totalQty.toLocaleString('en-IN', { maximumFractionDigits: 3 })}
              </div>
              <div style={{ fontSize: 12, opacity: 0.9, marginTop: 2 }}>{unit}</div>
            </div>
          </div>

          {/* Physical Area Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {areas.map((area) => (
              <div
                key={area.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  padding: '10px 14px',
                  backgroundColor: area.bg,
                  borderRadius: 10,
                  border: `1px solid ${area.border}`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 8,
                        backgroundColor: '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                      }}
                    >
                      {area.icon}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#1E293B' }}>{area.title}</div>
                      <div style={{ fontSize: 11, color: '#64748B' }}>{area.description}</div>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right', flexShrink: 0, paddingLeft: 12 }}>
                    <div style={{ fontSize: 15, fontWeight: 700, color: area.color }}>
                      {area.quantity.toLocaleString('en-IN', { maximumFractionDigits: 3 })}
                    </div>
                    <div style={{ fontSize: 10, color: '#64748B', textTransform: 'uppercase' }}>{unit}</div>
                  </div>
                </div>

                {area.batches && area.batches.length > 0 && (
                  <div
                    style={{
                      marginTop: 8,
                      paddingTop: 8,
                      borderTop: `1px dashed ${area.border}`,
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 6,
                    }}
                  >
                    {area.batches.map((b, bIdx) => (
                      <span
                        key={`${b.batch_code}-${bIdx}`}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          fontSize: 11,
                          padding: '2px 8px',
                          borderRadius: 6,
                          backgroundColor: '#FFFFFF',
                          color: area.color,
                          border: `1px solid ${area.border}`,
                          fontWeight: 600,
                          boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                        }}
                      >
                        <span>🏷️ {b.batch_code || 'DEFAULT'}</span>
                        <span style={{ fontWeight: 800 }}>• {b.quantity.toLocaleString('en-IN', { maximumFractionDigits: 3 })} {unit}</span>
                      </span>
                    ))}
                  </div>
                )}

                {area.childLocations && area.childLocations.length > 0 && (
                  <div
                    style={{
                      marginTop: 8,
                      paddingTop: 8,
                      borderTop: `1px dashed ${area.border}`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6,
                    }}
                  >
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#475569', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Warehouse size={12} color="#64748b" />
                      <span>Location Breakdown ({area.childLocations.length} locations)</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {area.childLocations.map((cloc) => (
                        <div
                          key={cloc.location_id}
                          style={{
                            padding: '4px 8px',
                            borderRadius: 6,
                            backgroundColor: 'rgba(255, 255, 255, 0.7)',
                            border: `1px solid ${area.border}`,
                            fontSize: 11,
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontWeight: 600, color: '#334155' }}>📍 {cloc.location_name || cloc.location_id}</span>
                            <span style={{ fontWeight: 700, color: area.color }}>
                              {cloc.balance.toLocaleString('en-IN', { maximumFractionDigits: 3 })} {unit}
                            </span>
                          </div>
                          {cloc.batches && cloc.batches.length > 0 && (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 3 }}>
                              {cloc.batches.map((cb, cbIdx) => (
                                <span
                                  key={`${cb.batch_code}-${cbIdx}`}
                                  style={{
                                    fontSize: 10,
                                    padding: '1px 5px',
                                    borderRadius: 4,
                                    backgroundColor: '#FFFFFF',
                                    color: '#475569',
                                    border: '1px solid #e2e8f0',
                                    fontWeight: 500,
                                  }}
                                >
                                  🏷️ {cb.batch_code || 'DEFAULT'}: {cb.quantity.toLocaleString('en-IN', { maximumFractionDigits: 3 })}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div
            style={{
              fontSize: 11,
              color: '#94A3B8',
              textAlign: 'center',
              marginTop: 4,
              fontStyle: 'italic',
            }}
          >
            Double-entry ledger balances strictly mapped to location accounts.
          </div>
        </div>

        {/* Footer Quick Actions */}
        <div
          style={{
            padding: '12px 20px',
            borderTop: '1px solid #E2E8F0',
            backgroundColor: '#F8FAFC',
            display: 'flex',
            gap: 8,
          }}
        >
          {onStockIn && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onStockIn(product);
              }}
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 4,
                padding: '9px 0',
                backgroundColor: '#008069',
                color: '#FFFFFF',
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <Plus size={14} />
              <span>Stock In</span>
            </button>
          )}

          {onStockOut && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onStockOut(product);
              }}
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 4,
                padding: '9px 0',
                backgroundColor: '#DC2626',
                color: '#FFFFFF',
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <Minus size={14} />
              <span>Stock Out</span>
            </button>
          )}

          {onStockTransfer && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onStockTransfer(product);
              }}
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 4,
                padding: '9px 0',
                backgroundColor: '#2563EB',
                color: '#FFFFFF',
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <ArrowRightLeft size={14} />
              <span>Transfer</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '9px 16px',
              backgroundColor: '#FFFFFF',
              color: '#475569',
              borderRadius: 8,
              fontSize: 12,
              fontWeight: 600,
              border: '1px solid #CBD5E1',
              cursor: 'pointer',
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

