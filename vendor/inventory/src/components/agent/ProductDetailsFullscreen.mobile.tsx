import React, { useEffect, useState, useRef } from 'react';
import { useShortcutAction, useShortcutScope } from '@geeksman/core-ui';
import {
  ArrowLeft,
  X,
  Package,
  Barcode,
  Hash,
  Scale,
  Layers,
  Copy,
  Check,
  Plus,
  Minus,
  ShieldCheck,
  AlertTriangle,
  XCircle,
  ArrowLeftRight,
  BarChart2,
} from 'lucide-react';
import { resolveMediaUrl } from '@geeksman/core-ui';
import { AgentProductItem, AgentStockSettings } from '../../hooks/useInventoryAgent';
import { useLiveInventory } from '../../hooks/useLiveInventory';
import { useItemLocations } from '../../hooks/useItemLocations';
import './StockAgent.css';

const fullscreenRootStyle: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  width: '100vw',
  height: '100dvh',
  backgroundColor: '#F0F2F5',
  zIndex: 10000,
  display: 'flex',
  flexDirection: 'column',
  boxSizing: 'border-box',
  overflow: 'hidden',
  animation: 'slideInFromRight 0.22s cubic-bezier(0.25, 0.1, 0.25, 1)',
};

const emeraldHeaderStyle: React.CSSProperties = {
  backgroundColor: '#008069',
  color: '#FFFFFF',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  paddingTop: 'calc(0.5rem + env(safe-area-inset-top, 0px))',
  paddingBottom: '0.5rem',
  paddingLeft: '16px',
  paddingRight: '16px',
  minHeight: 'calc(52px + env(safe-area-inset-top, 0px))',
  boxSizing: 'border-box',
  flexShrink: 0,
  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.18)',
  zIndex: 10,
};

const backBtnStyle: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  color: '#FFFFFF',
  cursor: 'pointer',
  padding: 6,
  margin: -6,
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const headerTitleStyle: React.CSSProperties = {
  margin: 0,
  fontSize: 18,
  fontWeight: 700,
  color: '#FFFFFF',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};

const headerSubtitleStyle: React.CSSProperties = {
  fontSize: 12,
  color: 'rgba(255, 255, 255, 0.85)',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};

const closeBtnStyle: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  color: '#FFFFFF',
  cursor: 'pointer',
  padding: 6,
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const scrollContentStyle: React.CSSProperties = {
  flex: 1,
  overflowY: 'auto',
  WebkitOverflowScrolling: 'touch',
  padding: '16px',
  display: 'flex',
  flexDirection: 'column',
  gap: 14,
  boxSizing: 'border-box',
  paddingBottom: 'calc(24px + env(safe-area-inset-bottom, 0px))',
};

const profileCardStyle: React.CSSProperties = {
  backgroundColor: '#FFFFFF',
  borderRadius: 16,
  padding: '24px 18px',
  border: '1px solid #E2E8F0',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  textAlign: 'center',
  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
};

export interface ProductDetailsFullscreenMobileProps {
  isOpen: boolean;
  onClose: () => void;
  product: AgentProductItem | null;
  agentSettings?: AgentStockSettings;
  isOnlyDefaultLocationAllowed?: boolean;
  onStockIn?: () => void;
  onStockOut?: () => void;
  onStockTransfer?: () => void;
  onShowLiveStock?: () => void;
}

export const ProductDetailsFullscreenMobile: React.FC<ProductDetailsFullscreenMobileProps> = ({
  isOpen,
  onClose,
  product,
  agentSettings,
  isOnlyDefaultLocationAllowed,
  onStockIn,
  onStockOut,
  onStockTransfer,
  onShowLiveStock,
}) => {
  const [copiedSku, setCopiedSku] = useState(false);
  const [imgError, setImgError] = useState(false);
  const { stock: liveStock, isLive } = useLiveInventory({
    variantId: product?.variant_id,
  });
  const { locations: itemLocations } = useItemLocations(product?.variant_id, product?.sku_code);

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const pushedRef = useRef(false);

  useShortcutScope('modal:product-details-fullscreen', isOpen);
  useShortcutAction('modal.product_details_fullscreen.close', () => onCloseRef.current(), {
    scope: 'modal:product-details-fullscreen',
    defaultShortcut: 'escape',
    label: 'Close Product Details',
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
      window.history.pushState({ modal: 'product-details-fullscreen' }, '');
      pushedRef.current = true;
      window.addEventListener('popstate', handlePopState);
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('popstate', handlePopState);
        if (pushedRef.current && window.history.state && window.history.state.modal === 'product-details-fullscreen') {
          pushedRef.current = false;
          window.history.back();
        }
      }
    };
  }, [isOpen]);

  useEffect(() => {
    setImgError(false);
  }, [product?.image_path]);

  if (!isOpen || !product) {
    return null;
  }

  const baseUnit = product.unit || (product as any).base_unit || product.unit_name || 'Units';

  const handleCopySku = () => {
    if (!product.sku_code) return;
    navigator.clipboard?.writeText(product.sku_code);
    setCopiedSku(true);
    setTimeout(() => setCopiedSku(false), 1800);
  };

  const hasImage = Boolean(product.image_path) && !imgError;

  return (
    <div
      className="product-details-drawer product-details-fullscreen-mobile"
      style={fullscreenRootStyle}
    >
      {/* 1. WhatsApp Emerald Top Header (Just like Group Details / Contact Info) */}
      <div style={emeraldHeaderStyle}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, flex: 1 }}>
          <button
            type="button"
            onClick={onClose}
            aria-label="Back"
            className="product-details-back-btn"
            style={backBtnStyle}
          >
            <ArrowLeft size={22} color="#FFFFFF" />
          </button>
          <div style={{ minWidth: 0 }}>
            <h2 style={headerTitleStyle}>
              Product Details
            </h2>
            <div style={headerSubtitleStyle}>
              SKU: {product.sku_code || 'N/A'}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close details"
          className="product-details-close-btn"
          style={closeBtnStyle}
        >
          <X size={20} color="#FFFFFF" />
        </button>
      </div>

      {/* 2. Full-Width Scrollable Content */}
      <div style={scrollContentStyle}>
        {/* Product Profile Card */}
        <div style={profileCardStyle}>
          {/* Image / Avatar */}
          {hasImage ? (
            <img
              src={resolveMediaUrl(product.image_path!)}
              alt={product.variant_name}
              onError={() => setImgError(true)}
              style={{
                width: 120,
                height: 120,
                borderRadius: 20,
                objectFit: 'cover',
                border: '1px solid #CBD5E1',
                boxShadow: '0 4px 14px rgba(0, 0, 0, 0.08)',
                marginBottom: 14,
              }}
            />
          ) : (
            <div
              style={{
                width: 120,
                height: 120,
                borderRadius: 20,
                backgroundColor: '#008069',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 36,
                fontWeight: 800,
                boxShadow: '0 4px 14px rgba(0, 128, 105, 0.25)',
                marginBottom: 14,
              }}
            >
              {product.variant_name ? product.variant_name.substring(0, 2).toUpperCase() : 'SK'}
            </div>
          )}

          {/* Product Name */}
          <h3
            style={{
              margin: '0 0 6px',
              fontSize: 17,
              fontWeight: 700,
              color: '#111B21',
              lineHeight: 1.35,
              wordBreak: 'break-word',
            }}
          >
            {product.variant_name}
          </h3>

          {/* Available Stock */}
          <div
            style={{
              fontSize: 24,
              fontWeight: 800,
              color: (liveStock ? liveStock.passed_quantity : product.available_quantity) > 0 ? '#008069' : '#DC2626',
              margin: '4px 0 10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <span>
              {liveStock ? liveStock.passed_quantity : product.available_quantity} {baseUnit}
            </span>
            <span
              style={{
                fontSize: 10,
                fontWeight: 600,
                backgroundColor: isLive ? '#ECFDF5' : '#F1F5F9',
                color: isLive ? '#059669' : '#64748B',
                border: `1px solid ${isLive ? '#A7F3D0' : '#CBD5E1'}`,
                borderRadius: 12,
                padding: '2px 7px',
              }}
            >
              {isLive ? '🟢 Live' : 'Cached'}
            </span>
          </div>

          {/* Status Badge */}
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '5px 14px',
              borderRadius: 20,
              fontSize: 12,
              fontWeight: 700,
              backgroundColor:
                product.status === 'IN_STOCK'
                  ? '#E7F7ED'
                  : product.status === 'LOW_STOCK'
                  ? '#FEF3C7'
                  : '#FEE2E2',
              color:
                product.status === 'IN_STOCK'
                  ? '#008069'
                  : product.status === 'LOW_STOCK'
                  ? '#B45309'
                  : '#DC2626',
              border: `1px solid ${
                product.status === 'IN_STOCK'
                  ? '#B7EBC6'
                  : product.status === 'LOW_STOCK'
                  ? '#FDE68A'
                  : '#FECACA'
              }`,
            }}
          >
            {product.status === 'IN_STOCK' ? (
              <ShieldCheck size={14} />
            ) : product.status === 'LOW_STOCK' ? (
              <AlertTriangle size={14} />
            ) : (
              <XCircle size={14} />
            )}
            {product.status === 'IN_STOCK' ? 'In Stock' : product.status === 'LOW_STOCK' ? 'Low Stock' : 'Out of Stock'}
          </span>

          {/* Instant Actions: Live Stock, Stock In, Stock Out & Transfer */}
          {(onStockIn || onStockOut || onStockTransfer || onShowLiveStock) && (
            <div style={{ display: 'flex', gap: 8, width: '100%', marginTop: 18 }}>
              {onShowLiveStock && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onShowLiveStock();
                  }}
                  title="View Live Stock Breakdown"
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    padding: '12px 0',
                    backgroundColor: '#0F766E',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: 10,
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: 'pointer',
                    boxShadow: '0 2px 6px rgba(15, 118, 110, 0.25)',
                  }}
                >
                  <BarChart2 size={16} />
                  <span>Live Stock</span>
                </button>
              )}
              {onStockIn && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onStockIn();
                  }}
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    padding: '12px 0',
                    backgroundColor: '#008069',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: 10,
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: 'pointer',
                    boxShadow: '0 2px 6px rgba(0, 128, 105, 0.25)',
                  }}
                >
                  <Plus size={16} />
                  <span>Stock In</span>
                </button>
              )}
              {onStockOut && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onStockOut();
                  }}
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    padding: '12px 0',
                    backgroundColor: '#DC2626',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: 10,
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: 'pointer',
                    boxShadow: '0 2px 6px rgba(220, 38, 38, 0.25)',
                  }}
                >
                  <Minus size={16} />
                  <span>Stock Out</span>
                </button>
              )}
              {onStockTransfer && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onStockTransfer();
                  }}
                  title="Record Stock Transfer"
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    padding: '12px 0',
                    backgroundColor: '#2563EB',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: 10,
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: 'pointer',
                    boxShadow: '0 2px 6px rgba(37, 99, 235, 0.25)',
                  }}
                >
                  <ArrowLeftRight size={16} />
                  <span>Transfer</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Stock Breakdown Grid */}
        {/* Stock Metrics 2x2 Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div className="stock-metric-card">
            <div className="stock-metric-title">Available</div>
            <div className="stock-metric-val" style={{ color: '#008069' }}>
              {product.available_quantity} <span className="stock-metric-unit">{baseUnit}</span>
            </div>
          </div>

          <div className="stock-metric-card">
            <div className="stock-metric-title">On Hand</div>
            <div className="stock-metric-val" style={{ color: '#111B21' }}>
              {product.on_hand_quantity ?? product.available_quantity}{' '}
              <span className="stock-metric-unit">{baseUnit}</span>
            </div>
          </div>

          <div className="stock-metric-card">
            <div className="stock-metric-title">Reserved</div>
            <div className="stock-metric-val" style={{ color: '#B45309' }}>
              {product.reserved_quantity ?? 0} <span className="stock-metric-unit">{baseUnit}</span>
            </div>
          </div>

          <div className="stock-metric-card">
            <div className="stock-metric-title">Damaged</div>
            <div className="stock-metric-val" style={{ color: '#DC2626' }}>
              {product.damaged_quantity ?? 0} <span className="stock-metric-unit">{baseUnit}</span>
            </div>
          </div>
        </div>

        {/* Specifications Inset Group */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 16,
            border: '1px solid #E2E8F0',
            overflow: 'hidden',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
          }}
        >
          <div
            style={{
              padding: '12px 16px',
              borderBottom: '1px solid #F1F5F9',
              fontSize: 11,
              fontWeight: 700,
              color: '#64748B',
              textTransform: 'uppercase',
              letterSpacing: 0.5,
            }}
          >
            Item Specifications
          </div>

          {/* SKU Row */}
          <div className="stock-spec-row">
            <div className="stock-spec-label">
              <Hash size={15} />
              <span>SKU Code</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: '#111B21' }}>
                {product.sku_code || 'N/A'}
              </span>
              {product.sku_code && (
                <button
                  type="button"
                  onClick={handleCopySku}
                  title="Copy SKU"
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: 2,
                    color: copiedSku ? '#008069' : '#94A3B8',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  {copiedSku ? <Check size={14} /> : <Copy size={14} />}
                </button>
              )}
            </div>
          </div>

          {/* Barcode Row */}
          <div className="stock-spec-row">
            <div className="stock-spec-label">
              <Barcode size={15} />
              <span>Barcode</span>
            </div>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#111B21' }}>
              {product.barcode || 'N/A'}
            </span>
          </div>

          {/* Unit / Packing */}
          <div className="stock-spec-row">
            <div className="stock-spec-label">
              <Scale size={15} />
              <span>Base Unit</span>
            </div>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#111B21' }}>
              {baseUnit}
            </span>
          </div>

          {/* Batch Tracking */}
          <div className="stock-spec-row">
            <div className="stock-spec-label">
              <Layers size={15} />
              <span>Batch Tracking</span>
            </div>
            <span
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: product.is_batch_tracking_enabled ? '#008069' : '#64748B',
              }}
            >
              {product.is_batch_tracking_enabled ? 'Active / Tracked' : 'Not Tracked'}
            </span>
          </div>
        </div>

        {/* Assigned Warehouse Locations & Slotting Card */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 16,
            border: '1px solid #E2E8F0',
            overflow: 'hidden',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
            padding: '14px 16px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 10,
            }}
          >
            <span style={{ fontSize: 13, fontWeight: 700, color: '#111B21' }}>Assigned Storage Locations</span>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: '#008069',
                backgroundColor: '#E8F5E9',
                padding: '2px 8px',
                borderRadius: 10,
              }}
            >
              {itemLocations.length} Assigned
            </span>
          </div>

          {Boolean(isOnlyDefaultLocationAllowed ?? agentSettings?.only_default_location_allowed) && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 10px',
                backgroundColor: '#EFF6FF',
                border: '1px solid #BFDBFE',
                borderRadius: 8,
                fontSize: 12,
                color: '#1E40AF',
                fontWeight: 600,
                marginBottom: 10,
              }}
            >
              <span>🔒 Allotment Policy Enforced: Stock In & Out for this item are restricted to these designated locations.</span>
            </div>
          )}

          {itemLocations.length === 0 ? (
            <div style={{ fontSize: 12, color: '#64748B', fontStyle: 'italic', padding: '6px 0' }}>
              {Boolean(isOnlyDefaultLocationAllowed ?? agentSettings?.only_default_location_allowed)
                ? 'No dedicated storage room assigned. Under strict policy, stock is routed strictly to General Storage (Head Office Sellable Storage).'
                : 'No dedicated storage locations assigned yet. Defaults to general storage.'}
            </div>
          ) : (
            itemLocations.map((loc, idx) => (
              <div
                key={loc.id || idx}
                style={{
                  padding: '8px 0',
                  borderBottom: idx === itemLocations.length - 1 ? 'none' : '1px solid #F1F5F9',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#111B21' }}>
                    📍 {loc.location_name || loc.location_id}
                  </span>
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      color: '#475569',
                      backgroundColor: '#F1F5F9',
                      padding: '1px 6px',
                      borderRadius: 4,
                    }}
                  >
                    {loc.slot_type}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', fontSize: 11 }}>
                  {loc.is_default_putaway && (
                    <span style={{ color: '#008069', fontWeight: 600, backgroundColor: '#E8F5E9', padding: '1px 6px', borderRadius: 4 }}>
                      ⭐ Default Inward
                    </span>
                  )}
                  {loc.source_integration === 'A3PL_GROUP_NAME' && (
                    <span style={{ color: '#6B21A8', fontWeight: 600, backgroundColor: '#F3E8FF', padding: '1px 6px', borderRadius: 4 }}>
                      Ajit Pharma A3PL
                    </span>
                  )}
                  <span style={{ color: '#64748B', marginLeft: 'auto' }}>
                    Stock: <strong style={{ color: '#111B21' }}>{loc.current_stock ?? 0} {baseUnit}</strong>
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

