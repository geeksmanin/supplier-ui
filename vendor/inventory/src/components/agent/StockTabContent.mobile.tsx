import React from 'react';
import { Search, RefreshCw, Plus, Minus, ArrowLeft, X, ArrowRightLeft, BarChart2, MoreVertical, QrCode } from 'lucide-react';
import { VerifiedBlueTick } from '@geeksman/core-ui';
import { AgentStockAvatar } from './AgentStockAvatar';
import { ItemLedgerDrilldown } from './ItemLedgerDrilldown';
import { AgentStockHeaderMenu } from './AgentStockHeaderMenu';
import { AgentChatStream } from './AgentChatStream';
import { StockTabProductList } from './StockTabProductList';
import { StockTabModals } from './StockTabModals';
import { StockRoomFilter } from './StockRoomFilter';
import { tabStyles } from './StockTabContent.styles';
import type { StockTabContentViewProps } from './useStockTabContent';
import './StockAgent.css';

export type { StockTabContentViewProps };

export const StockTabContentMobile: React.FC<StockTabContentViewProps> = ({
  onOpenLedgerInChat, onPostMovementToChat,
  products, loadingProducts, loadingMore, productsError, isOnline, loadMoreProducts, totalResults, hasMore,
  locations, loadLocations, selectedLocation, setSelectedLocation, selectedProduct, drilldownOpen, closeProductDrilldown, activeDrilldownTab,
  switchDrilldownTab, selectedBatchCode, filterByBatch, ledgerEntries, loadingLedger, batches, loadingBatches,
  searchCatalogueStocks, fetchStockBreakdown, searchTerm, isSearchFocused, setIsSearchFocused, handleSearchChange,
  agentSettings, chatInput, setChatInput, chatPhotos, setChatPhotos, brokenImages, markImageBroken,
  selectedZoomPhoto, zoomPhotoGallery, zoomPhotoInitialIndex, handleOpenPhotoZoom, setZoomPhotoIndex, closeZoomPhoto,
  commonFeedOpen, setCommonFeedOpen, headerMenuOpen, setHeaderMenuOpen, scannerOpen, setScannerOpen,
  isCameraModalOpen, setIsCameraModalOpen, editingPhoto, closeEditingPhoto,
  isLoading = false, onLoadOlderMessages, hasOlderMessages, loadingOlderMessages,
  allMessages, commonMessages, recordingMovement, assistantProcessing, handleExecuteMovement, handleOpenInChatSettings, handleSendChatMessage, handlePhotoUpload,
  handleCameraCapture, handleApplyEditedPhoto, handleOpenMovement, handleOpenProductDetails,
  handlePostLiveStockBreakdown, handleSaveSettings, handleDismissEphemeral, handleOpenProductDrilldown,
  handleRefresh, handleCommonFeedBack, handleScanSuccess, onRetryMessage,
}) => {
  return (
    <div className="stock-agent-container">
      <div className="stock-agent-toolbar" style={tabStyles.mobileToolbar}>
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
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
              setScannerOpen(true);
            }}
            title="Scan Barcode / QR Code"
            style={{ background: 'none', border: 'none', padding: '2px 4px', cursor: 'pointer', color: '#008069', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
          >
            <QrCode size={18} />
          </button>
        </div>

        <StockRoomFilter
          locations={locations}
          selectedLocation={selectedLocation}
          onSelectLocation={setSelectedLocation}
          compact
        />
        <button className="stock-back-btn" onClick={handleRefresh} title="Refresh Stock" type="button">
          <RefreshCw size={16} color="#54656f" />
        </button>
      </div>

      <StockTabProductList
        variant="mobile"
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
        onSelectPinned={() => setCommonFeedOpen(true)}
        onOpenProductDetails={handleOpenProductDetails}
        onLoadMore={loadMoreProducts}
        onRetry={handleRefresh}
      />

      <div style={{ padding: '8px 12px calc(8px + max(env(safe-area-inset-bottom, 0px), var(--sab, 0px))) 12px', backgroundColor: '#FFFFFF', borderTop: '1px solid #E2E8F0', display: 'flex', gap: 8, zIndex: 20, flexShrink: 0, boxSizing: 'border-box', boxShadow: '0 -2px 10px rgba(0, 0, 0, 0.04)' }}>
        <button type="button" className="stock-in-btn" onClick={() => handleOpenMovement('STOCK_IN', undefined, true)} style={{ flex: 1, minWidth: 0, height: 44, backgroundColor: '#008069', color: '#FFFFFF', borderRadius: 12, padding: '0 8px', fontSize: 13, fontWeight: 700, border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, whiteSpace: 'nowrap', cursor: 'pointer', boxShadow: '0 1px 3px rgba(0, 128, 105, 0.25)' }}>
          <Plus size={16} /><span>In</span>
        </button>
        <button type="button" className="stock-out-btn" onClick={() => handleOpenMovement('STOCK_OUT', undefined, true)} style={{ flex: 1, minWidth: 0, height: 44, backgroundColor: '#DC2626', color: '#FFFFFF', borderRadius: 12, padding: '0 8px', fontSize: 13, fontWeight: 700, border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, whiteSpace: 'nowrap', cursor: 'pointer', boxShadow: '0 1px 3px rgba(220, 38, 38, 0.25)' }}>
          <Minus size={16} /><span>Out</span>
        </button>
        <button type="button" className="stock-transfer-btn" onClick={() => handleOpenMovement('STOCK_TRANSFER', undefined, true)} style={{ flex: 1, minWidth: 0, height: 44, backgroundColor: '#007AFF', color: '#FFFFFF', borderRadius: 12, padding: '0 8px', fontSize: 13, fontWeight: 700, border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, whiteSpace: 'nowrap', cursor: 'pointer', boxShadow: '0 1px 3px rgba(0, 122, 255, 0.25)' }}>
          <ArrowRightLeft size={16} /><span>Transfer</span>
        </button>
        <button type="button" className="stock-live-btn" onClick={() => handlePostLiveStockBreakdown(null, true)} style={{ flex: 1, minWidth: 0, height: 44, backgroundColor: '#0D9488', color: '#FFFFFF', borderRadius: 12, padding: '0 8px', fontSize: 13, fontWeight: 700, border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, whiteSpace: 'nowrap', cursor: 'pointer', boxShadow: '0 1px 3px rgba(13, 148, 136, 0.25)' }}>
          <BarChart2 size={16} /><span>Live Stock</span>
        </button>
      </div>

      {drilldownOpen && selectedProduct && (
        <ItemLedgerDrilldown
          product={selectedProduct}
          activeTab={activeDrilldownTab}
          onSwitchTab={switchDrilldownTab}
          selectedBatchCode={selectedBatchCode}
          onSelectBatch={filterByBatch}
          ledgerEntries={ledgerEntries}
          loadingLedger={loadingLedger}
          batches={batches}
          loadingBatches={loadingBatches}
          onClose={closeProductDrilldown}
          onOpenInChat={onOpenLedgerInChat}
          onRecordAction={(op, p) => handleOpenMovement(op, p, true)}
          onShowLiveStock={(p) => handlePostLiveStockBreakdown(p, true)}
          messages={allMessages}
          onPostMovementToChat={onPostMovementToChat}
          productsList={products}
          locationsList={locations}
          onSearchProducts={searchCatalogueStocks}
          onFetchStockBreakdown={fetchStockBreakdown}
          onExecuteMovement={handleExecuteMovement}
          onDismissEphemeral={handleDismissEphemeral}
          agentSettings={agentSettings}
        />
      )}

      {commonFeedOpen && (
        <div className="stock-drilldown-slide" style={tabStyles.fullScreenSlide}>
          <AgentChatStream
            header={({ isSearchOpen, toggleSearch }) => (
              <div style={tabStyles.commonChatHeader}>
                <div style={tabStyles.flexRowGap10}>
                  <button type="button" onClick={handleCommonFeedBack} aria-label="Back" title="Back to Product List" style={tabStyles.chatHeaderIconBtn}>
                    <ArrowLeft size={20} />
                  </button>
                  <AgentStockAvatar size={36} />
                  <div style={tabStyles.minWidth0Flex1}>
                    <div style={tabStyles.chatHeaderTitle}>
                      <span>Agent Stock</span>
                      <VerifiedBlueTick size={15} />
                      <span style={{ display: 'inline-flex', alignItems: 'center', fontSize: '0.62rem', fontWeight: 700, color: '#FFFFFF', backgroundColor: 'rgba(255, 255, 255, 0.22)', border: '1px solid rgba(255, 255, 255, 0.35)', padding: '1px 5px', borderRadius: '4px', letterSpacing: '0.04em', textTransform: 'uppercase' }}>AI</span>
                    </div>
                    <div style={{ fontSize: 11, color: 'rgba(255, 255, 255, 0.85)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Stock Operations &amp; Common Activity Chat</div>
                  </div>
                </div>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 2 }}>
                  <button
                    type="button"
                    data-testid="agent-stock-chat-search-btn"
                    onClick={toggleSearch}
                    title="Search messages"
                    aria-label="Search messages"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 36,
                      height: 36,
                      borderRadius: 8,
                      border: 'none',
                      backgroundColor: isSearchOpen ? 'rgba(255, 255, 255, 0.22)' : 'transparent',
                      color: '#FFFFFF',
                      cursor: 'pointer',
                    }}
                  >
                    <Search size={19} />
                  </button>
                  <button type="button" onClick={() => setHeaderMenuOpen(!headerMenuOpen)} title="Actions" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36, borderRadius: 8, border: 'none', backgroundColor: 'transparent', color: '#FFFFFF', cursor: 'pointer' }}>
                    <MoreVertical size={20} />
                  </button>
                  <AgentStockHeaderMenu
                    isOpen={headerMenuOpen}
                    onClose={() => setHeaderMenuOpen(false)}
                    onOpenLiveStock={() => handlePostLiveStockBreakdown(null, true)}
                    onOpenSettings={handleOpenInChatSettings}
                    onRefresh={handleRefresh}
                  />
                </div>
              </div>
            )}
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
            onStockIn={(p) => handleOpenMovement('STOCK_IN', p, true)}
            onStockOut={(p) => handleOpenMovement('STOCK_OUT', p, true)}
            onStockTransfer={(p) => handleOpenMovement('STOCK_TRANSFER', p, true)}
            onShowLiveStock={(p) => handlePostLiveStockBreakdown(p || null, true)}
            onOpenSettings={handleOpenInChatSettings}
            agentSettings={agentSettings}
            locationsList={locations}
            selectedProduct={null}
            hideProductHeader={false}
            onFetchLocations={loadLocations}
            onLoadOlderMessages={onLoadOlderMessages}
            hasOlderMessages={hasOlderMessages}
            loadingOlderMessages={loadingOlderMessages}
            onSaveSettings={handleSaveSettings}
            onDismissEphemeral={handleDismissEphemeral}
            onOpenProductDrilldown={(varId, name, sku, unit) => handleOpenProductDrilldown(varId, name, sku, unit, true)}
            productsList={products}
            onSearchProducts={searchCatalogueStocks}
            onFetchStockBreakdown={fetchStockBreakdown}
            onExecuteMovement={handleExecuteMovement}
            onZoomPhoto={handleOpenPhotoZoom}
            onRetryMessage={onRetryMessage}
          />
        </div>
      )}

      <StockTabModals
        selectedProduct={selectedProduct}
        agentSettings={agentSettings}
        onOpenMovement={(op, p) => handleOpenMovement(op, p, true)}
        onShowLiveStock={(p) => handlePostLiveStockBreakdown(p, true)}
        scannerOpen={scannerOpen}
        setScannerOpen={setScannerOpen}
        onScanSuccess={handleScanSuccess}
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
        openCameraWithEditor={false}
        onCameraCapture={handleCameraCapture}
      />
    </div>
  );
};
