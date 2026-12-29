import React from 'react';
import {
  X, Package, Barcode, Hash, Scale, Layers, Copy, Check, Plus, Minus, ShieldCheck, AlertTriangle, XCircle,
  ArrowRightLeft, Lock, MapPin, Tag, BarChart2, Archive,
} from 'lucide-react';
import { resolveMediaUrl } from '@geeksman/core-ui';
import { AgentProductItem, AgentStockSettings } from '../../hooks/useInventoryAgent';
import { inspectorStyles } from './inspectorStyles';
import { ProductDetailsSpecsAndLocations } from './ProductDetailsSpecsAndLocations';

export interface ProductDetailsInspectorDesktopProps {
  isOpen: boolean;
  onClose: () => void;
  product: AgentProductItem | null;
  agentSettings?: AgentStockSettings;
  isOnlyDefaultLocationAllowed?: boolean;
  onStockIn?: () => void;
  onStockOut?: () => void;
  onStockTransfer?: () => void;
  onShowLiveStock?: () => void;
  isMobile?: boolean;
  copiedSku?: boolean;
  imgError?: boolean;
  setImgError?: (val: boolean) => void;
  liveStock?: any;
  isLive?: boolean;
  itemLocations?: any[];
  handleCopySku?: () => void;
}

export const ProductDetailsInspectorDesktop: React.FC<ProductDetailsInspectorDesktopProps> = ({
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
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.45)',
        backdropFilter: 'blur(3px)',
        zIndex: 10000,
        display: 'flex',
        justifyContent: 'flex-end',
        alignItems: 'stretch',
        transition: 'opacity 0.2s ease',
      }}
      onClick={onClose}
    >
      <div
        className="product-details-drawer item-profile-side-inspector"
        style={{
          width: '100%',
          maxWidth: 420,
          backgroundColor: '#F8FAFC',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '-4px 0 24px rgba(0, 0, 0, 0.15)',
          overflowY: 'auto',
          animation: 'slideInFromRight 0.24s cubic-bezier(0.25, 0.1, 0.25, 1)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 20px',
            backgroundColor: '#FFFFFF',
            borderBottom: '1px solid #E2E8F0',
            position: 'sticky',
            top: 0,
            zIndex: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                backgroundColor: '#ECFDF5',
                color: '#059669',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Package size={18} />
            </div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#0F172A' }}>
              Product Details
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            style={{
              background: 'none',
              border: 'none',
              color: '#64748B',
              cursor: 'pointer',
              padding: 6,
              borderRadius: 6,
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Body Content */}
        <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Hero Card */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 12,
              padding: 20,
              border: '1px solid #E2E8F0',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
            }}
          >
            {hasImage ? (
              <img
                src={resolveMediaUrl(product.image_path!)}
                alt={product.variant_name}
                onError={() => setImgError(true)}
                style={{
                  width: 100,
                  height: 100,
                  borderRadius: 14,
                  objectFit: 'cover',
                  border: '1px solid #E2E8F0',
                  marginBottom: 14,
                }}
              />
            ) : (
              <div
                style={{
                  width: 100,
                  height: 100,
                  borderRadius: 14,
                  backgroundColor: '#008069',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 32,
                  fontWeight: 800,
                  marginBottom: 14,
                }}
              >
                {product.variant_name ? product.variant_name.substring(0, 2).toUpperCase() : 'SK'}
              </div>
            )}

            <h3 style={{ margin: '0 0 6px', fontSize: 16, fontWeight: 700, color: '#0F172A' }}>
              {product.variant_name}
            </h3>

            <div
              style={{
                fontSize: 22,
                fontWeight: 800,
                color: (liveStock ? liveStock.passed_quantity : product.available_quantity) > 0 ? '#008069' : '#DC2626',
                margin: '2px 0 8px',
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

            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '4px 12px',
                borderRadius: 20,
                fontSize: 12,
                fontWeight: 600,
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

            {/* Actions */}
            {(onStockIn || onStockOut || onStockTransfer || onShowLiveStock) && (
              <div style={{ display: 'flex', gap: 8, width: '100%', marginTop: 16 }}>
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
                      padding: '10px 0',
                      backgroundColor: '#0F766E',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: 8,
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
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
                      padding: '10px 0',
                      backgroundColor: '#008069',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: 8,
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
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
                      padding: '10px 0',
                      backgroundColor: '#DC2626',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: 8,
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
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
                      padding: '10px 0',
                      backgroundColor: '#2563EB',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: 8,
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                    }}
                  >
                    <ArrowRightLeft size={16} />
                    <span>Transfer</span>
                  </button>
                )}
              </div>
            )}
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
    </div>
  );
};
