import React from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Package, Hash, Tag, Layers, CheckCircle2, AlertCircle, DollarSign, FileText, Edit2, ExternalLink } from 'lucide-react';
import { Button, resolveMediaUrl, ImageThumbnailWithZoom } from '@geeksman/core-ui';

export interface LineItemDetailsData {
  id?: number | string;
  variant_id?: number | string;
  product_id?: number | string;
  sku_code?: string;
  variant_name?: string;
  image_url?: string;
  pack_qty?: number;
  packaging_name?: string;
  packaging_size?: number;
  pass_qty_received?: number;
  fail_qty_received?: number;
  unit_cost?: number;
  line_total?: number;
  remarks?: string;
  metadata?: any;
}

interface LineItemDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: LineItemDetailsData | null;
  itemIndex?: number;
  isLocked?: boolean;
  onEdit?: (item: LineItemDetailsData, index?: number) => void;
}

export const LineItemDetailsModal: React.FC<LineItemDetailsModalProps> = ({
  isOpen,
  onClose,
  item,
  itemIndex,
  isLocked,
  onEdit,
}) => {
  const navigate = useNavigate();
  if (!isOpen || !item) return null;

  const packQty = Number(item.pack_qty || 0);
  const packagingSize = Number(item.packaging_size || 1) > 0 ? Number(item.packaging_size || 1) : 1;
  const packagingName = item.packaging_name || 'Unit';
  const totalUnits = packQty * packagingSize;
  const unitCost = Number(item.unit_cost || 0);
  const lineTotal = item.line_total !== undefined ? Number(item.line_total) : (packQty * unitCost);
  const passRecvd = Number(item.pass_qty_received || 0);
  const failRecvd = Number(item.fail_qty_received || 0);
  const totalRecvd = passRecvd + failRecvd;
  const pendingUnits = Math.max(0, totalUnits - passRecvd);

  const getFulfillmentBadge = () => {
    if (totalUnits > 0 && passRecvd >= totalUnits) {
      return { label: 'Fully Received', bg: '#dcfce7', text: '#15803d', border: '#bbf7d0' };
    }
    if (passRecvd > 0) {
      return { label: 'Partially Received', bg: '#fef9c3', text: '#854d0e', border: '#fef08a' };
    }
    return { label: 'Pending Inward', bg: '#f1f5f9', text: '#475569', border: '#e2e8f0' };
  };

  const badge = getFulfillmentBadge();

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.45)',
        backdropFilter: 'blur(4px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        animation: 'poItemFadeIn 0.2s ease-out',
      }}
      onClick={onClose}
    >
      <style>{`
        @keyframes poItemFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes poItemScaleIn {
          from { opacity: 0; transform: scale(0.96) translateY(8px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          width: '100%',
          maxWidth: '560px',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.05)',
          border: '1px solid #e2e8f0',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          maxHeight: '90vh',
          animation: 'poItemScaleIn 0.2s ease-out',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '1.25rem 1.5rem',
            borderBottom: '1px solid #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: '#f8fafc',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                backgroundColor: '#eff6ff',
                color: '#2563eb',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Package size={20} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>
                  Line Item #{itemIndex !== undefined ? itemIndex + 1 : ''} Details
                </h3>
                <span
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    padding: '0.15rem 0.5rem',
                    borderRadius: '20px',
                    backgroundColor: badge.bg,
                    color: badge.text,
                    border: `1px solid ${badge.border}`,
                  }}
                >
                  {badge.label}
                </span>
              </div>
              <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.15rem' }}>
                Full procurement specifications and quantities
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: '#64748b',
              cursor: 'pointer',
              padding: '0.4rem',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div style={{ padding: '1.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Main Title & Identifiers */}
          <div
            style={{
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '1rem 1.25rem',
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
            }}
          >
            <div
              onClick={() => {
                if (item.variant_id) {
                  onClose();
                  navigate(`/variants/${item.variant_id}`);
                }
              }}
              title={item.variant_id ? `View Variant #${item.variant_id}` : undefined}
            >
              <ImageThumbnailWithZoom
                src={item.image_url}
                alt={item.variant_name}
                size={56}
                zoomSize={260}
                rounded={10}
              />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                onClick={() => {
                  if (item.variant_id) {
                    onClose();
                    navigate(`/variants/${item.variant_id}`);
                  }
                }}
                style={{
                  fontSize: '1.05rem',
                  fontWeight: 700,
                  color: item.variant_id ? '#2563eb' : '#0f172a',
                  cursor: item.variant_id ? 'pointer' : 'default',
                  textDecoration: item.variant_id ? 'underline' : 'none',
                  lineHeight: 1.4,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                }}
                title={item.variant_id ? `Open Variant #${item.variant_id}` : undefined}
              >
                <span>{item.variant_name || 'Unnamed Variant'}</span>
                {item.variant_id && <ExternalLink size={14} style={{ opacity: 0.75 }} />}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.4rem', flexWrap: 'wrap' }}>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    fontFamily: 'monospace',
                    backgroundColor: '#e0f2fe',
                    color: '#0369a1',
                    padding: '0.2rem 0.55rem',
                    borderRadius: '6px',
                    letterSpacing: '0.03em',
                  }}
                >
                  <Tag size={12} /> {item.sku_code || 'N/A'}
                </span>
                {item.variant_id && (
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.25rem',
                      fontSize: '0.75rem',
                      color: '#64748b',
                      backgroundColor: '#ffffff',
                      padding: '0.2rem 0.5rem',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                    }}
                  >
                    <Hash size={12} /> Variant #{item.variant_id}
                  </span>
                )}
                {item.product_id && item.product_id !== item.variant_id && (
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.25rem',
                      fontSize: '0.75rem',
                      color: '#64748b',
                      backgroundColor: '#ffffff',
                      padding: '0.2rem 0.5rem',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                    }}
                  >
                    <Hash size={12} /> Product #{item.product_id}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Core Metric Cards Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
            <div
              style={{
                backgroundColor: '#eff6ff',
                border: '1px solid #bfdbfe',
                borderRadius: '10px',
                padding: '0.85rem 1rem',
              }}
            >
              <div style={{ fontSize: '0.7rem', color: '#1e40af', fontWeight: 600, textTransform: 'uppercase' }}>
                Ordered Qty
              </div>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#1d4ed8', marginTop: '0.2rem' }}>
                {packQty} <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>packs</span>
              </div>
              <div style={{ fontSize: '0.72rem', color: '#3b82f6', marginTop: '0.15rem' }}>
                = {totalUnits.toLocaleString()} base units
              </div>
            </div>

            <div
              style={{
                backgroundColor: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '10px',
                padding: '0.85rem 1rem',
              }}
            >
              <div style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase' }}>
                Unit Rate
              </div>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a', marginTop: '0.2rem' }}>
                ₹{unitCost.toFixed(2)}
              </div>
              <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '0.15rem' }}>
                per {packagingName}
              </div>
            </div>

            <div
              style={{
                backgroundColor: '#ecfdf5',
                border: '1px solid #a7f3d0',
                borderRadius: '10px',
                padding: '0.85rem 1rem',
              }}
            >
              <div style={{ fontSize: '0.7rem', color: '#047857', fontWeight: 600, textTransform: 'uppercase' }}>
                Line Total
              </div>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#059669', marginTop: '0.2rem' }}>
                ₹{lineTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div style={{ fontSize: '0.72rem', color: '#10b981', marginTop: '0.15rem' }}>
                INR (taxable)
              </div>
            </div>
          </div>

          {/* Packaging & Quantities Breakdown */}
          <div
            style={{
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '1.1rem 1.25rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.85rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.825rem', fontWeight: 700, color: '#334155' }}>
              <Layers size={16} color="#6366f1" />
              <span>Packaging & Conversion Specifications</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', fontSize: '0.85rem' }}>
              <div>
                <span style={{ color: '#64748b' }}>Packaging Type:</span>{' '}
                <strong style={{ color: '#0f172a' }}>{packagingName}</strong>
              </div>
              <div>
                <span style={{ color: '#64748b' }}>Units per Pack:</span>{' '}
                <strong style={{ color: '#0f172a' }}>{packagingSize}x</strong>
              </div>
              <div>
                <span style={{ color: '#64748b' }}>Total Quantity in Base Units:</span>{' '}
                <strong style={{ color: '#0f172a' }}>{totalUnits.toLocaleString()} units</strong>
              </div>
              <div>
                <span style={{ color: '#64748b' }}>Rate per Base Unit:</span>{' '}
                <strong style={{ color: '#0f172a' }}>
                  ₹{(packagingSize > 0 ? unitCost / packagingSize : unitCost).toFixed(2)}
                </strong>
              </div>
            </div>
          </div>

          {/* Goods Inward / QC Audit Status */}
          <div
            style={{
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '1.1rem 1.25rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.85rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.825rem', fontWeight: 700, color: '#334155' }}>
              <CheckCircle2 size={16} color="#059669" />
              <span>Warehouse Receiving & Quality Check (QC)</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
              <div style={{ backgroundColor: '#f0fdf4', padding: '0.75rem', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
                <div style={{ fontSize: '0.7rem', color: '#166534', fontWeight: 600 }}>Pass Received</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#15803d', marginTop: '0.15rem' }}>
                  {passRecvd.toLocaleString()} <span style={{ fontSize: '0.75rem' }}>units</span>
                </div>
              </div>
              <div style={{ backgroundColor: '#fef2f2', padding: '0.75rem', borderRadius: '8px', border: '1px solid #fecaca' }}>
                <div style={{ fontSize: '0.7rem', color: '#991b1b', fontWeight: 600 }}>Fail / Rejected</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#dc2626', marginTop: '0.15rem' }}>
                  {failRecvd.toLocaleString()} <span style={{ fontSize: '0.75rem' }}>units</span>
                </div>
              </div>
              <div style={{ backgroundColor: '#f8fafc', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: '0.7rem', color: '#475569', fontWeight: 600 }}>Pending Balance</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginTop: '0.15rem' }}>
                  {pendingUnits.toLocaleString()} <span style={{ fontSize: '0.75rem' }}>units</span>
                </div>
              </div>
            </div>
          </div>

          {/* Remarks */}
          {item.remarks && (
            <div
              style={{
                backgroundColor: '#fffbeb',
                border: '1px solid #fde68a',
                borderRadius: '10px',
                padding: '0.85rem 1rem',
                fontSize: '0.85rem',
                color: '#92400e',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 700, fontSize: '0.75rem', marginBottom: '0.2rem' }}>
                <FileText size={14} /> Item Remarks / Instructions
              </div>
              {item.remarks}
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '1rem 1.5rem',
            borderTop: '1px solid #e2e8f0',
            backgroundColor: '#f8fafc',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '0.75rem',
          }}
        >
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          {!isLocked && onEdit && (
            <Button
              variant="primary"
              onClick={() => {
                onClose();
                onEdit(item, itemIndex);
              }}
              style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
            >
              <Edit2 size={15} /> Edit This Item
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
