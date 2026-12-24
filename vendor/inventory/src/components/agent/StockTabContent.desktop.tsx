import React from 'react';
import { Search, Package, RefreshCw, X, Settings, BarChart2 } from 'lucide-react';
import { resolveMediaUrl } from '@geeksman/core-ui';
import { CachedMediaImage } from './CachedMediaImage';
import { AgentChatStream } from './AgentChatStream';
import { StockTabProductList } from './StockTabProductList';
import { StockTabModals } from './StockTabModals';
import { StockRoomFilter } from './StockRoomFilter';
import { tabStyles } from './StockTabContent.styles';
import type { StockTabContentViewProps } from './useStockTabContent';
import './StockAgent.css';

export type { StockTabContentViewProps };

export const StockTabContentDesktop: React.FC<StockTabContentViewProps & { leftHeader?: React.ReactNode }> = ({
  leftHeader,
  products, loadingProducts, loadingMore, productsError, isOnline, loadMoreProducts, totalResults, hasMore,
  locations, loadLocations, selectedLocation, setSelectedLocation, selectedProduct, closeProductDrilldown, loadingLedger, searchCatalogueStocks, fetchStockBreakdown,
  searchTerm, isSearchFocused, setIsSearchFocused, handleSearchChange, recordingMovement, assistantProcessing,
  agentSettings, chatInput, setChatInput, chatPhotos, setChatPhotos, brokenImages, markImageBroken,
  selectedZoomPhoto, zoomPhotoGallery, zoomPhotoInitialIndex, handleOpenPhotoZoom, setZoomPhotoIndex, closeZoomPhoto,
  detailsDrawerOpen, setDetailsDrawerOpen, isCameraModalOpen, setIsCameraModalOpen, editingPhoto, closeEditingPhoto,
  isLoading = false, hideHeader = false, onLoadOlderMessages, hasOlderMessages, loadingOlderMessages,
  productMessages, commonMessages, handleExecuteMovement, handleOpenInChatSettings, handleSendChatMessage,
  handlePhotoUpload, handleCameraCapture, handleApplyEditedPhoto, handleOpenMovement, handleOpenProductDetails,
  handlePostLiveStockBreakdown, handleSaveSettings, handleDismissEphemeral, handleOpenProductDrilldown, handleRefresh, onRetryMessage,
}) => {
  const openProductDrilldownDesktop = (vId: string | number, name?: string, sku?: string, unit?: string) =>
    handleOpenProductDrilldown(vId, name, sku, unit, false);

  return (
    <div style={tabStyles.mainContainer}>
      <div style={tabStyles.leftCol}>
        {leftHeader}
        <div className="stock-agent-toolbar" style={tabStyles.toolbar}>
          <div
            className={`stock-search-wrap bounding-box ${isSearchFocused ? 'focused' : ''}`}
            data-bounding-box="true"
            style={{ flex: 1, display: 'flex', alignItems: 'center', backgroundColor: isSearchFocused ? '#FFFFFF' : '#F0F2F5', border: isSearchFocused ? '1px solid #008069' : '1px solid #E2E8F0', boxShadow: isSearchFocused ? '0 0 0 3px rgba(0, 128, 105, 0.16)' : 'none', borderRadius: 10, padding: '6px 12px', gap: 8, transition: 'all 0.2s cubic-bezier(0.25, 0.1, 0.25, 1)', boxSizing: 'border-box' }}
          >
            <Search size={16} color={isSearchFocused ? '#008069' : '#54656f'} />
            <input
              type="text"
              className="stock-search-input bare-input"
              data-bare-input="true"
              placeholder="Search catalogue items by name, SKU..."
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
              style={{ border: 'none', outline: 'none', boxShadow: 'none', WebkitBoxShadow: 'none', WebkitAppearance: 'none', background: 'transparent', width: '100%', fontSize: 14, color: '#111b21', padding: 0 }}
            />
            {searchTerm.trim().length > 0 && (
              <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleSearchChange(''); }} title="Clear search" style={{ background: 'none', border: 'none', padding: '2px 4px', cursor: 'pointer', color: '#8696A0', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <X size={15} />
              </button>
            )}
          </div>
          <StockRoomFilter
            locations={locations}
            selectedLocation={selectedLocation}
            onSelectLocation={setSelectedLocation}
          />
          <button className="stock-back-btn" onClick={handleOpenInChatSettings} title="Agent Stock Settings (In-Chat)" type="button" style={{ cursor: 'pointer' }}>
            <Settings size={15} color="#54656f" />
          </button>
          <button className="stock-back-btn" onClick={handleRefresh} title="Refresh Stock" type="button">
            <RefreshCw size={15} color="#54656f" style={{ animation: loadingProducts ? 'stockSpin 0.8s linear infinite' : 'none' }} />
          </button>
        </div>

        {loadingProducts && products.length > 0 && (
          <div style={{ height: 2, width: '100%', backgroundColor: '#e2e8f0', overflow: 'hidden', flexShrink: 0 }}>
            <div className="stock-skeleton-shimmer" style={{ height: '100%', width: '100%' }} />
          </div>
        )}

        <StockTabProductList
          variant="desktop"
          products={products}
          loadingProducts={loadingProducts}
          loadingMore={loadingMore}
          productsError={productsError}
          isOnline={isOnline}
          searchTerm={searchTerm}
          totalResults={totalResults}
          hasMore={hasMore}
          selectedProduct={selectedProduct}
          brokenImages={brokenImages}
          onMarkImageBroken={markImageBroken}
          onSelectPinned={closeProductDrilldown}
          onOpenProductDetails={handleOpenProductDetails}
          onLoadMore={loadMoreProducts}
          onRetry={handleRefresh}
        />
      </div>

      <div style={tabStyles.rightCol}>
        {selectedProduct ? (
          <AgentChatStream
            header={({ isSearchOpen, toggleSearch }) => (
              <div style={{ height: 60, backgroundColor: '#F0F2F5', padding: '10px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #E9EDEF', zIndex: 10, flexShrink: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div onClick={() => setDetailsDrawerOpen(true)} role="button" tabIndex={0} title="Click to view Product Details" className="stock-header-product-trigger" style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', userSelect: 'none', borderRadius: 10, padding: '4px 8px', transition: 'background-color 0.15s ease' }}>
                    {selectedProduct.image_path ? (
                      <img src={resolveMediaUrl(selectedProduct.image_path)} alt={selectedProduct.variant_name} style={{ width: 40, height: 40, borderRadius: 10, objectFit: 'cover', border: '1px solid #d1d7db', flexShrink: 0 }} />
                    ) : (
                      <div style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: '#008069', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 700, flexShrink: 0 }}>
                        {selectedProduct.variant_name ? selectedProduct.variant_name.substring(0, 2).toUpperCase() : 'SK'}
                      </div>
                    )}
                    <div>
                      <div style={tabStyles.title15}>{selectedProduct.variant_name}</div>
                      <div style={tabStyles.sub12}>SKU: {selectedProduct.sku_code || 'N/A'} • Available: {selectedProduct.available_quantity} {selectedProduct.unit_name}</div>
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button
                    type="button"
                    data-testid="agent-stock-chat-search-btn"
                    onClick={toggleSearch}
                    title="Search messages in this item stream"
                    aria-label="Search messages"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 34,
                      height: 34,
                      backgroundColor: isSearchOpen ? '#E8FAF4' : '#FFFFFF',
                      color: isSearchOpen ? '#008069' : '#54656F',
                      border: `1px solid ${isSearchOpen ? '#008069' : '#D1D7DB'}`,
                      borderRadius: 8,
                      cursor: 'pointer',
                    }}
                  >
                    <Search size={15} />
                  </button>
                  <button type="button" onClick={closeProductDrilldown} title="Back to Common Feed" style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '7px 12px', backgroundColor: '#FFFFFF', color: '#54656F', border: '1px solid #D1D7DB', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                    <span>Back to Feed</span>
                  </button>
                  <button type="button" onClick={() => handlePostLiveStockBreakdown(selectedProduct)} title="Share Live Stock Breakdown to Chat" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 12px', backgroundColor: '#0F766E', color: '#FFFFFF', border: 'none', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer', boxShadow: '0 1px 3px rgba(15, 118, 110, 0.25)' }}>
                    <BarChart2 size={14} />
                    <span>Live Stock</span>
                  </button>
                </div>
              </div>
            )}
            messages={productMessages}
            emptyState={
              <div style={{ textAlign: 'center', padding: '60px 16px', color: '#667781', margin: 'auto 0' }}>
                {selectedProduct.image_path && !brokenImages[String(selectedProduct.id)] ? (
                  <CachedMediaImage
                    mediaPath={selectedProduct.image_path}
                    alt={selectedProduct.variant_name}
                    onError={() => markImageBroken(String(selectedProduct.id))}
                    style={{ width: 88, height: 88, borderRadius: 16, objectFit: 'contain', border: '1.5px solid #E2E8F0', boxShadow: '0 8px 20px -6px rgba(0, 0, 0, 0.12)', margin: '0 auto 14px', backgroundColor: '#FFFFFF', display: 'block' }}
                  />
                ) : (
                  <Package size={36} style={{ margin: '0 auto 12px', color: '#8696A0' }} />
                )}
                <h3 style={{ margin: 0, fontSize: 17, color: '#111B21', fontWeight: 700 }}>{selectedProduct.variant_name}</h3>
                <p style={{ margin: '8px auto 0', fontSize: 13, maxWidth: 420, lineHeight: 1.5 }}>No stock vouchers recorded yet for this item. Use the Stock In or Stock Out buttons below to record the first movement.</p>
              </div>
            }
            isLoading={loadingLedger}
            loadingText={`Loading ledger transactions for ${selectedProduct.variant_name}...`}
            chatInput={chatInput}
            onChatInputChange={setChatInput}
            onSendMessage={handleSendChatMessage}
            chatPhotos={chatPhotos}
            onPhotoUpload={handlePhotoUpload}
            onCameraClick={() => setIsCameraModalOpen(true)}
            onRemovePhoto={(idx) => setChatPhotos((prev) => prev.filter((_, i) => i !== idx))}
            inputPlaceholder={`Ask Agent Stock about ${selectedProduct.variant_name} or post a remark...`}
            onStockIn={() => handleOpenMovement('STOCK_IN', selectedProduct)}
            onStockOut={() => handleOpenMovement('STOCK_OUT', selectedProduct)}
            onStockTransfer={() => handleOpenMovement('STOCK_TRANSFER', selectedProduct)}
            onShowLiveStock={() => handlePostLiveStockBreakdown(selectedProduct)}
            onDismissEphemeral={handleDismissEphemeral}
            productsList={products}
            locationsList={locations}
            agentSettings={agentSettings}
            selectedProduct={selectedProduct}
            hideProductHeader={true}
            onFetchLocations={loadLocations}
            onSearchProducts={searchCatalogueStocks}
            onFetchStockBreakdown={fetchStockBreakdown}
            onExecuteMovement={handleExecuteMovement}
            onZoomPhoto={handleOpenPhotoZoom}
            onLoadOlderMessages={onLoadOlderMessages}
            hasOlderMessages={hasOlderMessages}
            loadingOlderMessages={loadingOlderMessages}
            onOpenProductDrilldown={openProductDrilldownDesktop}
            onRetryMessage={onRetryMessage}
          />
        ) : (
          <AgentChatStream
            header={
              hideHeader ? null : (
                <div style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8, borderBottom: '1px solid #E9EDEF', backgroundColor: '#F0F2F5', zIndex: 10, flexShrink: 0 }}>
                  <button type="button" onClick={handleRefresh} title="Refresh stock cache from backend summary" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', backgroundColor: '#FFFFFF', border: '1px solid #D1D7DB', borderRadius: 8, fontSize: 12, fontWeight: 600, color: '#54656F', cursor: 'pointer' }}>
                    <RefreshCw size={14} color="#54656F" />
                    <span>Refresh</span>
                  </button>
                  <button type="button" onClick={handleOpenInChatSettings} title="Agent Stock Settings (In-Chat)" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', backgroundColor: '#FFFFFF', border: '1px solid #D1D7DB', borderRadius: 8, fontSize: 12, fontWeight: 600, color: '#54656F', cursor: 'pointer' }}>
                    <Settings size={15} color="#54656F" />
                    <span>Settings</span>
                  </button>
                </div>
              )
            }
            messages={commonMessages}
            isLoading={isLoading}
            loadingText="Loading live warehouse activity stream..."
            isProcessing={recordingMovement || assistantProcessing}
            processingText={recordingMovement ? 'Recording stock voucher...' : 'Agent Stock is checking warehouse ledgers...'}
            chatInput={chatInput}
            onChatInputChange={setChatInput}
            onSendMessage={handleSendChatMessage}
            chatPhotos={chatPhotos}
            onPhotoUpload={handlePhotoUpload}
            onCameraClick={() => setIsCameraModalOpen(true)}
            onRemovePhoto={(idx) => setChatPhotos((prev) => prev.filter((_, i) => i !== idx))}
            inputPlaceholder="Ask Agent Stock or post a stock remark..."
            onStockIn={(p) => handleOpenMovement('STOCK_IN', p)}
            onStockOut={(p) => handleOpenMovement('STOCK_OUT', p)}
            onStockTransfer={(p) => handleOpenMovement('STOCK_TRANSFER', p)}
            onShowLiveStock={(p) => handlePostLiveStockBreakdown(p || null)}
            onOpenSettings={handleOpenInChatSettings}
            onSaveSettings={handleSaveSettings}
            onDismissEphemeral={handleDismissEphemeral}
            productsList={products}
            locationsList={locations}
            agentSettings={agentSettings}
            selectedProduct={null}
            hideProductHeader={false}
            onFetchLocations={loadLocations}
            onSearchProducts={searchCatalogueStocks}
            onFetchStockBreakdown={fetchStockBreakdown}
            onExecuteMovement={handleExecuteMovement}
            onZoomPhoto={handleOpenPhotoZoom}
            onLoadOlderMessages={onLoadOlderMessages}
            hasOlderMessages={hasOlderMessages}
            loadingOlderMessages={loadingOlderMessages}
            onOpenProductDrilldown={openProductDrilldownDesktop}
            onRetryMessage={onRetryMessage}
          />
        )}
      </div>

      <StockTabModals
        showDetailsDrawer={true}
        detailsDrawerOpen={detailsDrawerOpen}
        setDetailsDrawerOpen={setDetailsDrawerOpen}
        selectedProduct={selectedProduct}
        agentSettings={agentSettings}
        onOpenMovement={(op, p) => handleOpenMovement(op, p)}
        onShowLiveStock={(p) => handlePostLiveStockBreakdown(p)}
        selectedZoomPhoto={selectedZoomPhoto}
        zoomPhotoGallery={zoomPhotoGallery}
        zoomPhotoInitialIndex={zoomPhotoInitialIndex}
        setZoomPhotoIndex={setZoomPhotoIndex}
        closeZoomPhoto={closeZoomPhoto}
        editingPhoto={editingPhoto}
        closeEditingPhoto={closeEditingPhoto}
        onApplyEditedPhoto={handleApplyEditedPhoto}
        isCameraModalOpen={isCameraModalOpen}
        setIsCameraModalOpen={setIsCameraModalOpen}
        openCameraWithEditor={true}
        onCameraCapture={handleCameraCapture}
      />
    </div>
  );
};
