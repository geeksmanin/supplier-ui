import React from 'react';
import { ArrowLeft, MoreVertical } from 'lucide-react';
import { ImageLightboxModal } from '@geeksman/core-ui';
import { CachedMediaImage } from './CachedMediaImage';
import { ProductDetailsDrawer } from './ProductDetailsDrawer';
import { AgentChatStream } from './AgentChatStream';
import { AgentStockHeaderMenu } from './AgentStockHeaderMenu';
import { ItemLedgerDrilldownViewProps } from './useItemLedgerDrilldown';
import './StockAgent.css';

export const ItemLedgerDrilldownMobile: React.FC<ItemLedgerDrilldownViewProps> = ({
  product,
  loadingLedger,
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
  handleBackClick,
  productMessages,
  isAvailable,
}) => {
  return (
    <div
      className="stock-drilldown-slide"
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100dvh',
        width: '100vw',
        position: 'fixed',
        top: 0,
        left: 0,
        zIndex: 9999,
      }}
    >
      <AgentChatStream
        header={
          <div
            style={{
              paddingTop: 'calc(0.45rem + env(safe-area-inset-top, 0px))',
              paddingBottom: '0.45rem',
              paddingLeft: '12px',
              paddingRight: '12px',
              minHeight: 'calc(48px + env(safe-area-inset-top, 0px))',
              boxSizing: 'border-box',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              zIndex: 10,
              flexShrink: 0,
              backgroundColor: '#008069',
              color: '#FFFFFF',
              borderBottom: '1px solid #006D59',
              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.12)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: 1 }}>
              <button
                type="button"
                onClick={handleBackClick}
                aria-label="Back"
                title="Back to Product List"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 36,
                  height: 36,
                  borderRadius: 8,
                  border: 'none',
                  backgroundColor: 'transparent',
                  color: '#FFFFFF',
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                <ArrowLeft size={20} />
              </button>

              {/* Product Thumbnail & Details Trigger */}
              <div
                onClick={() => setDetailsDrawerOpen(true)}
                role="button"
                tabIndex={0}
                title="Click to view full Product Details"
                className="stock-header-product-trigger"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  cursor: 'pointer',
                  userSelect: 'none',
                  borderRadius: 10,
                  padding: '2px 4px',
                  minWidth: 0,
                  flex: 1,
                }}
              >
                {product.image_path ? (
                  <CachedMediaImage
                    mediaPath={product.image_path}
                    alt={product.variant_name}
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 10,
                      objectFit: 'cover',
                      border: '1px solid #E2E8F0',
                      flexShrink: 0,
                      backgroundColor: '#FFFFFF',
                      boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 10,
                      background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)',
                      color: '#1D4ED8',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 13,
                      fontWeight: 700,
                      flexShrink: 0,
                      border: '1px solid #BFDBFE',
                    }}
                  >
                    {product.variant_name ? product.variant_name.substring(0, 2).toUpperCase() : 'SK'}
                  </div>
                )}
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      color: '#FFFFFF',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {product.variant_name}
                  </div>
                  <div style={{ fontSize: 11, color: 'rgba(255, 255, 255, 0.85)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: 1 }}>
                    <span>SKU: {product.sku_code || 'N/A'}</span>
                    <span style={{ margin: '0 4px', color: 'rgba(255, 255, 255, 0.6)' }}>•</span>
                    <span style={{ fontWeight: 600, color: isAvailable ? '#A7F3D0' : '#FECACA' }}>
                      {product.available_quantity} {product.unit || (product as any).base_unit || product.unit_name || 'Units'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* 3-Dots Action Menu */}
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', flexShrink: 0 }}>
              <button
                type="button"
                onClick={() => setHeaderMenuOpen(!headerMenuOpen)}
                title="Product Actions"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 36,
                  height: 36,
                  borderRadius: 8,
                  border: 'none',
                  backgroundColor: 'transparent',
                  color: '#FFFFFF',
                  cursor: 'pointer',
                }}
              >
                <MoreVertical size={20} />
              </button>

              <AgentStockHeaderMenu
                isOpen={headerMenuOpen}
                onClose={() => setHeaderMenuOpen(false)}
                onOpenLiveStock={onShowLiveStock ? () => onShowLiveStock(product) : undefined}
                onShowPolicy={() => setDetailsDrawerOpen(true)}
              />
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
              padding: '48px 20px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              margin: 'auto 0',
            }}
          >
            {product.image_path ? (
              <CachedMediaImage
                mediaPath={product.image_path}
                alt={product.variant_name}
                style={{
                  width: 88,
                  height: 88,
                  borderRadius: 20,
                  objectFit: 'cover',
                  border: '1.5px solid #E2E8F0',
                  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 0 0 1px rgba(0,0,0,0.04)',
                  marginBottom: 16,
                  backgroundColor: '#FFFFFF',
                }}
              />
            ) : (
              <div
                style={{
                  width: 88,
                  height: 88,
                  borderRadius: 20,
                  background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)',
                  border: '1.5px solid #BFDBFE',
                  color: '#1D4ED8',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 28,
                  fontWeight: 800,
                  boxShadow: '0 10px 25px -5px rgba(37, 99, 235, 0.15)',
                  marginBottom: 16,
                }}
              >
                {product.variant_name ? product.variant_name.substring(0, 2).toUpperCase() : 'SK'}
              </div>
            )}

            <h3
              style={{
                margin: 0,
                fontSize: 16,
                color: '#0F172A',
                fontWeight: 700,
                maxWidth: 380,
                lineHeight: 1.4,
              }}
            >
              {product.variant_name}
            </h3>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                marginTop: 8,
                padding: '3px 10px',
                borderRadius: 12,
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

            <p style={{ margin: '12px auto 0', fontSize: 13, color: '#64748B', maxWidth: 360, lineHeight: 1.5 }}>
              No stock vouchers recorded yet for this item in this branch. Use the Stock In or Stock Out buttons below to record the first movement.
            </p>
          </div>
        }
        chatInput={chatInput}
        onChatInputChange={setChatInput}
        onSendMessage={handleSendChatMessage}
        chatPhotos={chatPhotos}
        onPhotoUpload={handlePhotoUpload}
        onRemovePhoto={handleRemovePhoto}
        inputPlaceholder={`Ask Agent Stock about ${product.variant_name} or post a remark...`}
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

      {/* Product Details Drawer */}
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
        isMobile={true}
      />

      {/* Full Photo Lightbox Modal with Slider and Arrow Key Navigation */}
      <ImageLightboxModal
        isOpen={Boolean(selectedZoomPhoto)}
        src={selectedZoomPhoto || ''}
        images={zoomPhotoGallery}
        initialIndex={zoomPhotoInitialIndex}
        onIndexChange={handleSelectZoomIndex}
        alt="Photo Proof"
        onClose={handleClosePhotoZoom}
      />
    </div>
  );
};
