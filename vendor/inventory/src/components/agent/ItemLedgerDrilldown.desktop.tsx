import React from 'react';
import { X, MoreVertical, BarChart2, Plus, Minus, ArrowRightLeft } from 'lucide-react';
import { resolveMediaUrl, ImageLightboxModal } from '@geeksman/core-ui';
import { ProductDetailsDrawer } from './ProductDetailsDrawer';
import { AgentChatStream } from './AgentChatStream';
import { AgentStockHeaderMenu } from './AgentStockHeaderMenu';
import { ItemLedgerDrilldownViewProps } from './useItemLedgerDrilldown';
import './StockAgent.css';

export const ItemLedgerDrilldownDesktop: React.FC<ItemLedgerDrilldownViewProps> = ({
  product,
  loadingLedger,
  onClose,
  onOpenInChat,
  onRecordAction,
  onShowLiveStock,
  productsList = [],
  locationsList = [],
  onSearchProducts,
  onFetchStockBreakdown,
  onExecuteMovement,
  onDismissEphemeral,
  agentSettings,
  selectedZoomPhoto,
  zoomPhotoGallery,
  zoomPhotoInitialIndex,
  handleOpenPhotoZoom,
  handleClosePhotoZoom,
  handleSelectZoomIndex,
  detailsDrawerOpen,
  setDetailsDrawerOpen,
  headerMenuOpen,
  setHeaderMenuOpen,
  chatInput,
  setChatInput,
  chatPhotos,
  handlePhotoUpload,
  handleRemovePhoto,
  handleSendChatMessage,
  productMessages,
  isAvailable,
}) => {
  return (
    <div
      className="stock-drilldown-desktop stock-drilldown-slide"
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        height: '100%',
        backgroundColor: '#FFFFFF',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <AgentChatStream
        header={
          <div
            style={{
              padding: '12px 20px',
              backgroundColor: '#FFFFFF',
              borderBottom: '1px solid #E2E8F0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxSizing: 'border-box',
              flexShrink: 0,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0, flex: 1 }}>
              {product.image_path ? (
                <img
                  src={resolveMediaUrl(product.image_path)}
                  alt={product.variant_name}
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 10,
                    objectFit: 'cover',
                    border: '1px solid #E2E8F0',
                    flexShrink: 0,
                    cursor: 'pointer',
                  }}
                  onClick={() => setDetailsDrawerOpen(true)}
                  title="View Product Specs"
                />
              ) : (
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 10,
                    background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)',
                    color: '#1D4ED8',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 15,
                    fontWeight: 700,
                    flexShrink: 0,
                    cursor: 'pointer',
                    border: '1px solid #BFDBFE',
                  }}
                  onClick={() => setDetailsDrawerOpen(true)}
                  title="View Product Specs"
                >
                  {product.variant_name ? product.variant_name.substring(0, 2).toUpperCase() : 'SK'}
                </div>
              )}

              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <h2
                    style={{
                      margin: 0,
                      fontSize: 15,
                      fontWeight: 700,
                      color: '#0F172A',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {product.variant_name}
                  </h2>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      padding: '2px 8px',
                      borderRadius: 12,
                      fontSize: 11,
                      fontWeight: 700,
                      backgroundColor: isAvailable ? '#F0FDF4' : '#FEF2F2',
                      color: isAvailable ? '#15803D' : '#B91C1C',
                      border: isAvailable ? '1px solid #DCFCE7' : '1px solid #FEE2E2',
                    }}
                  >
                    {isAvailable ? `In Stock: ${product.available_quantity} ${product.unit || (product as any).base_unit || product.unit_name || 'Units'}` : 'Out of Stock'}
                  </span>
                </div>
                <div style={{ fontSize: 12, color: '#64748B', marginTop: 2, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span>SKU: {product.sku_code || 'N/A'}</span>
                  <span>•</span>
                  <button
                    type="button"
                    onClick={() => setDetailsDrawerOpen(true)}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      color: '#2563EB',
                      cursor: 'pointer',
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                  >
                    View Details &amp; Batches
                  </button>
                </div>
              </div>
            </div>

            {/* Desktop Action Buttons & Close */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
              {onRecordAction && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <button
                    type="button"
                    onClick={() => onRecordAction('STOCK_IN', product)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      padding: '6px 12px',
                      borderRadius: 8,
                      border: 'none',
                      backgroundColor: '#008069',
                      color: '#FFFFFF',
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    <Plus size={14} />
                    <span>In</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRecordAction('STOCK_OUT', product)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      padding: '6px 12px',
                      borderRadius: 8,
                      border: 'none',
                      backgroundColor: '#DC2626',
                      color: '#FFFFFF',
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    <Minus size={14} />
                    <span>Out</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRecordAction('STOCK_TRANSFER', product)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      padding: '6px 12px',
                      borderRadius: 8,
                      border: 'none',
                      backgroundColor: '#2563EB',
                      color: '#FFFFFF',
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    <ArrowRightLeft size={14} />
                    <span>Transfer</span>
                  </button>
                </div>
              )}

              {onShowLiveStock && (
                <button
                  type="button"
                  onClick={() => onShowLiveStock(product)}
                  title="Share Live Stock Breakdown"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '6px 12px',
                    borderRadius: 8,
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#FFFFFF',
                    color: '#334155',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <BarChart2 size={14} color="#008069" />
                  <span>Breakdown</span>
                </button>
              )}

              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  onClick={() => setHeaderMenuOpen(!headerMenuOpen)}
                  title="Product Actions"
                  aria-label="Product Actions"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    border: '1px solid #E2E8F0',
                    backgroundColor: '#FFFFFF',
                    color: '#475569',
                    cursor: 'pointer',
                  }}
                >
                  <MoreVertical size={16} />
                </button>
                <AgentStockHeaderMenu
                  isOpen={headerMenuOpen}
                  onClose={() => setHeaderMenuOpen(false)}
                  onOpenLiveStock={onShowLiveStock ? () => onShowLiveStock(product) : undefined}
                  onShowPolicy={() => setDetailsDrawerOpen(true)}
                />
              </div>

              <button
                type="button"
                onClick={onClose}
                title="Close Drilldown"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  border: 'none',
                  backgroundColor: '#F1F5F9',
                  color: '#64748B',
                  cursor: 'pointer',
                }}
              >
                <X size={16} />
              </button>
            </div>
          </div>
        }
        messages={productMessages}
        isLoading={loadingLedger}
        loadingText={`Loading ledger history for ${product.variant_name}...`}
        emptyState={
          <div
            style={{
              textAlign: 'center',
              padding: '60px 20px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              margin: 'auto 0',
            }}
          >
            {product.image_path ? (
              <img
                src={resolveMediaUrl(product.image_path)}
                alt={product.variant_name}
                style={{
                  width: 96,
                  height: 96,
                  borderRadius: 22,
                  objectFit: 'cover',
                  border: '1.5px solid #E2E8F0',
                  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
                  marginBottom: 16,
                  backgroundColor: '#FFFFFF',
                }}
              />
            ) : (
              <div
                style={{
                  width: 96,
                  height: 96,
                  borderRadius: 22,
                  background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)',
                  border: '1.5px solid #BFDBFE',
                  color: '#1D4ED8',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 32,
                  fontWeight: 800,
                  boxShadow: '0 10px 25px -5px rgba(37, 99, 235, 0.15)',
                  marginBottom: 16,
                }}
              >
                {product.variant_name ? product.variant_name.substring(0, 2).toUpperCase() : 'SK'}
              </div>
            )}

            <h3 style={{ margin: 0, fontSize: 17, color: '#0F172A', fontWeight: 700 }}>
              {product.variant_name}
            </h3>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                marginTop: 8,
                padding: '4px 12px',
                borderRadius: 14,
                backgroundColor: isAvailable ? '#F0FDF4' : '#FEF2F2',
                border: isAvailable ? '1px solid #DCFCE7' : '1px solid #FEE2E2',
                color: isAvailable ? '#15803D' : '#B91C1C',
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              <span>SKU: {product.sku_code || 'N/A'}</span>
              <span>•</span>
              <span>Available: {product.available_quantity} {product.unit || (product as any).base_unit || product.unit_name || 'Units'}</span>
            </div>

            <p style={{ margin: '12px auto 0', fontSize: 13, color: '#64748B', maxWidth: 420, lineHeight: 1.5 }}>
              No stock movements recorded for this product yet. Use the action buttons above or post a message below to create the first voucher.
            </p>
          </div>
        }
        chatInput={chatInput}
        onChatInputChange={setChatInput}
        onSendMessage={handleSendChatMessage}
        chatPhotos={chatPhotos}
        onPhotoUpload={handlePhotoUpload}
        onRemovePhoto={handleRemovePhoto}
        inputPlaceholder={`Type a message, note, or remark about ${product.variant_name}...`}
        onStockIn={onRecordAction ? () => onRecordAction('STOCK_IN', product) : undefined}
        onStockOut={onRecordAction ? () => onRecordAction('STOCK_OUT', product) : undefined}
        onStockTransfer={onRecordAction ? () => onRecordAction('STOCK_TRANSFER', product) : undefined}
        onShowLiveStock={onShowLiveStock ? () => onShowLiveStock(product) : undefined}
        onZoomPhoto={handleOpenPhotoZoom}
        selectedProduct={product}
        hideProductHeader={true}
        hideChatInput={false}
        productsList={productsList}
        locationsList={locationsList}
        onSearchProducts={onSearchProducts}
        onFetchStockBreakdown={onFetchStockBreakdown}
        onExecuteMovement={onExecuteMovement}
        onDismissEphemeral={onDismissEphemeral}
        onOpenProductDrilldown={onOpenInChat}
        agentSettings={agentSettings}
      />

      {/* Product Details Drawer (Desktop modal) */}
      <ProductDetailsDrawer
        isOpen={detailsDrawerOpen}
        onClose={() => setDetailsDrawerOpen(false)}
        product={product}
        agentSettings={agentSettings}
        isOnlyDefaultLocationAllowed={agentSettings?.only_default_location_allowed}
        onStockIn={onRecordAction ? () => onRecordAction('STOCK_IN', product) : undefined}
        onStockOut={onRecordAction ? () => onRecordAction('STOCK_OUT', product) : undefined}
        onStockTransfer={onRecordAction ? () => onRecordAction('STOCK_TRANSFER', product) : undefined}
        onShowLiveStock={onShowLiveStock ? () => onShowLiveStock(product) : undefined}
        isMobile={false}
      />

      {/* Full Photo Lightbox Modal with Slider and Arrow Key Navigation */}
      <ImageLightboxModal
        isOpen={Boolean(selectedZoomPhoto)}
        src={resolveMediaUrl(selectedZoomPhoto || '')}
        images={zoomPhotoGallery}
        initialIndex={zoomPhotoInitialIndex}
        onIndexChange={handleSelectZoomIndex}
        alt="Photo Proof"
        onClose={handleClosePhotoZoom}
      />
    </div>
  );
};
