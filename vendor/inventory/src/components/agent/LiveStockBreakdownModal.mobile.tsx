import React, { useEffect, useRef } from 'react';
import { useShortcutAction, useShortcutScope } from '@geeksman/core-ui';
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

const backdropStyle: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  backgroundColor: 'rgba(15, 23, 42, 0.65)',
  backdropFilter: 'blur(4px)',
  zIndex: 9999,
  display: 'flex',
  alignItems: 'flex-end',
  justifyContent: 'center',
  boxSizing: 'border-box',
};

const sheetContainerStyle: React.CSSProperties = {
  width: '100%',
  maxHeight: '85vh',
  backgroundColor: '#FFFFFF',
  borderRadius: '16px 16px 0 0',
  boxShadow: '0 -10px 25px -5px rgba(0, 0, 0, 0.15)',
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
  animation: 'slideUpMobile 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
};

const grabberWrapStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'center',
  padding: '10px 0 4px',
  backgroundColor: '#F8FAFC',
};

const grabberBarStyle: React.CSSProperties = {
  width: 36,
  height: 4,
  borderRadius: 2,
  backgroundColor: '#CBD5E1',
};

const sheetHeaderStyle: React.CSSProperties = {
  padding: '10px 16px 14px',
  borderBottom: '1px solid #E2E8F0',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  backgroundColor: '#F8FAFC',
};

const headerTitleStyle: React.CSSProperties = {
  margin: 0,
  fontSize: 15,
  fontWeight: 700,
  color: '#0F172A',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};

const headerSubStyle: React.CSSProperties = {
  fontSize: 11.5,
  color: '#64748B',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};

const flexRowGap4Style: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 4,
};

const contentBodyStyle: React.CSSProperties = {
  padding: '14px 16px',
  overflowY: 'auto',
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
};

const totalBannerStyle: React.CSSProperties = {
  padding: '12px 14px',
  backgroundColor: '#0F766E',
  borderRadius: 12,
  color: '#FFFFFF',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  boxShadow: '0 2px 4px rgba(15, 118, 110, 0.2)',
};

const areaListWrapStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
};

const footerBarStyle: React.CSSProperties = {
  padding: '10px 16px calc(12px + max(env(safe-area-inset-bottom, 0px), var(--sab, 0px)))',
  borderTop: '1px solid #E2E8F0',
  backgroundColor: '#F8FAFC',
  display: 'flex',
  gap: 8,
  boxSizing: 'border-box',
};

const actionBtnBaseStyle: React.CSSProperties = {
  flex: 1,
  minHeight: 44,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 4,
  color: '#FFFFFF',
  borderRadius: 10,
  fontSize: 12.5,
  fontWeight: 700,
  border: 'none',
  cursor: 'pointer',
};

const actionBtnInStyle: React.CSSProperties = {
  ...actionBtnBaseStyle,
  backgroundColor: '#008069',
};

const actionBtnOutStyle: React.CSSProperties = {
  ...actionBtnBaseStyle,
  backgroundColor: '#DC2626',
};

const actionBtnTransferStyle: React.CSSProperties = {
  ...actionBtnBaseStyle,
  backgroundColor: '#2563EB',
};

const closeBtnStyle: React.CSSProperties = {
  minHeight: 44,
  padding: '0 14px',
  backgroundColor: '#FFFFFF',
  color: '#475569',
  borderRadius: 10,
  fontSize: 12,
  fontWeight: 600,
  border: '1px solid #CBD5E1',
  cursor: 'pointer',
};

export const LiveStockBreakdownModalMobile: React.FC<LiveStockBreakdownModalProps> = ({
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
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const pushedRef = useRef(false);

  useShortcutScope('modal:livestock-breakdown', isOpen);
  useShortcutAction('modal.livestock_breakdown.close', () => onCloseRef.current(), {
    scope: 'modal:livestock-breakdown',
    defaultShortcut: 'escape',
    label: 'Close Stock Breakdown',
    allowInInput: true,
    enabled: isOpen,
  });

  useEffect(() => {
    if (!isOpen) return;
    pushedRef.current = false;
    const handlePopState = () => {
      pushedRef.current = false;
      onCloseRef.current();
    };
    if (typeof window !== 'undefined') {
      window.history.pushState({ modal: 'livestock-breakdown-modal' }, '');
      pushedRef.current = true;
      window.addEventListener('popstate', handlePopState);
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('popstate', handlePopState);
        if (pushedRef.current && window.history.state && window.history.state.modal === 'livestock-breakdown-modal') {
          pushedRef.current = false;
          window.history.back();
        }
      }
    };
  }, [isOpen]);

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
      style={backdropStyle}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div style={sheetContainerStyle}>
        {/* Grabber Handle */}
        <div style={grabberWrapStyle}>
          <div style={grabberBarStyle} />
        </div>

        {/* Mobile Sheet Header */}
        <div style={sheetHeaderStyle}>
          <div style={{ minWidth: 0, flex: 1, paddingRight: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
              <Warehouse size={16} color="#0F766E" />
              <h3 style={headerTitleStyle}>
                Live Stock Breakdown
              </h3>
            </div>
            <div style={headerSubStyle}>
              {itemName} • <span style={{ fontFamily: 'monospace' }}>SKU: {sku}</span>
            </div>
          </div>

          <div style={flexRowGap4Style}>
            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                disabled={isLoading}
                title="Refresh Live Breakdown"
                style={{
                  border: 'none',
                  background: 'transparent',
                  padding: 8,
                  borderRadius: 8,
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
              onClick={onClose}
              title="Close"
              style={{
                border: 'none',
                background: 'transparent',
                padding: 8,
                borderRadius: 8,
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
        <div style={contentBodyStyle}>
          {/* Total Stock Banner */}
          <div style={totalBannerStyle}>
            <div>
              <div style={{ fontSize: 10.5, textTransform: 'uppercase', letterSpacing: 0.8, opacity: 0.9 }}>
                Total Physical Stock
              </div>
              <div style={{ fontSize: 11.5, opacity: 0.75, marginTop: 2 }}>
                Across all warehouse stages
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 20, fontWeight: 800, lineHeight: 1.1 }}>
                {totalQty.toLocaleString('en-IN', { maximumFractionDigits: 3 })}
              </div>
              <div style={{ fontSize: 11.5, opacity: 0.9, marginTop: 2 }}>{unit}</div>
            </div>
          </div>

          {/* 5 Physical Area Cards */}
          <div style={areaListWrapStyle}>
            {areas.map((area) => (
              <div
                key={area.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  padding: '9px 12px',
                  backgroundColor: area.bg,
                  borderRadius: 10,
                  border: `1px solid ${area.border}`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: 8,
                        backgroundColor: '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {area.icon}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 12.5, fontWeight: 700, color: '#1E293B' }}>{area.title}</div>
                      <div style={{ fontSize: 10.5, color: '#64748B' }}>{area.description}</div>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right', flexShrink: 0, paddingLeft: 10 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: area.color }}>
                      {area.quantity.toLocaleString('en-IN', { maximumFractionDigits: 3 })}
                    </div>
                    <div style={{ fontSize: 9.5, color: '#64748B', textTransform: 'uppercase' }}>{unit}</div>
                  </div>
                </div>

                {area.batches && area.batches.length > 0 && (
                  <div
                    style={{
                      marginTop: 6,
                      paddingTop: 6,
                      borderTop: `1px dashed ${area.border}`,
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 4,
                    }}
                  >
                    {area.batches.map((b, bIdx) => (
                      <span
                        key={`${b.batch_code}-${bIdx}`}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 3,
                          fontSize: 10,
                          padding: '2px 6px',
                          borderRadius: 5,
                          backgroundColor: '#FFFFFF',
                          color: area.color,
                          border: `1px solid ${area.border}`,
                          fontWeight: 600,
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
                      marginTop: 6,
                      paddingTop: 6,
                      borderTop: `1px dashed ${area.border}`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 4,
                    }}
                  >
                    <div style={{ fontSize: 10, fontWeight: 700, color: '#475569', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Warehouse size={11} color="#64748b" />
                      <span>Locations ({area.childLocations.length}):</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {area.childLocations.map((cloc) => (
                        <div
                          key={cloc.location_id}
                          style={{
                            padding: '4px 6px',
                            borderRadius: 5,
                            backgroundColor: 'rgba(255, 255, 255, 0.7)',
                            border: `1px solid ${area.border}`,
                            fontSize: 10,
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontWeight: 600, color: '#334155' }}>📍 {cloc.location_name || cloc.location_id}</span>
                            <span style={{ fontWeight: 700, color: area.color }}>
                              {cloc.balance.toLocaleString('en-IN', { maximumFractionDigits: 3 })} {unit}
                            </span>
                          </div>
                          {cloc.batches && cloc.batches.length > 0 && (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3, marginTop: 2 }}>
                              {cloc.batches.map((cb, cbIdx) => (
                                <span
                                  key={`${cb.batch_code}-${cbIdx}`}
                                  style={{
                                    fontSize: 9,
                                    padding: '1px 4px',
                                    borderRadius: 3,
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
        </div>

        {/* Footer 44px Action Bar */}
        <div style={footerBarStyle}>
          {onStockIn && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onStockIn(product);
              }}
              style={actionBtnInStyle}
            >
              <Plus size={15} />
              <span>In</span>
            </button>
          )}

          {onStockOut && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onStockOut(product);
              }}
              style={actionBtnOutStyle}
            >
              <Minus size={15} />
              <span>Out</span>
            </button>
          )}

          {onStockTransfer && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onStockTransfer(product);
              }}
              style={actionBtnTransferStyle}
            >
              <ArrowRightLeft size={15} />
              <span>Transfer</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            style={closeBtnStyle}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

