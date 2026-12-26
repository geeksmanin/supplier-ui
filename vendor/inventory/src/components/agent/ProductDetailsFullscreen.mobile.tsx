import React from 'react';
import {
  ArrowLeft, X, Package, Barcode, Hash, Scale, Layers, Copy, Check, Plus, Minus, ShieldCheck, AlertTriangle,
  XCircle, ArrowRightLeft, Lock, MapPin, Tag, BarChart2, Archive,
} from 'lucide-react';
import { resolveMediaUrl } from '@geeksman/core-ui';
import { AgentProductItem, AgentStockSettings } from '../../hooks/useInventoryAgent';
import {
  fullscreenRootStyle,
  emeraldHeaderStyle,
  backBtnStyle,
  headerTitleStyle,
  headerSubtitleStyle,
  closeBtnStyle,
  scrollContentStyle,
  profileCardStyle
} from './ProductDetailsFullscreen.mobile.styles';
import { ProductDetailsSpecsAndLocations } from './ProductDetailsSpecsAndLocations';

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
  copiedSku?: boolean;
  imgError?: boolean;
  setImgError?: (val: boolean) => void;
  liveStock?: any;
  isLive?: boolean;
  itemLocations?: any[];
  handleCopySku?: () => void;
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
  copiedSku = false,
  imgError = false,
  setImgError = () => {},
  liveStock = null,
  isLive = false,
  itemLocations = [],
  handleCopySku = () => {},
}) => {
  if (!isOpen || !product) {
    return null;
  }

  const baseUnit = product.unit || (product as any).base_unit || product.unit_name || 'Units';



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

        <ProductDetailsSpecsAndLocations
          product={product}
          baseUnit={baseUnit}
          copiedSku={copiedSku}
          handleCopySku={handleCopySku}
          itemLocations={itemLocations}
          agentSettings={agentSettings}
          isOnlyDefaultLocationAllowed={isOnlyDefaultLocationAllowed}
        />
      </div>
    </div>
  );
};
