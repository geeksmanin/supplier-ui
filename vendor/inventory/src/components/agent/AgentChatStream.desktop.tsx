import React from 'react';
import { Camera, Send, ChevronDown, Minimize2, Maximize2, Search } from 'lucide-react';
import { StockActionBar } from './buttons';
import { AgentChatMessageItem } from './AgentChatMessageItem';
import { AgentChatSearchBar } from './AgentChatSearchBar';
import { streamStyles } from './AgentChatStream.styles';
import type { AgentChatStreamViewProps } from './useAgentChatStream';

export type { AgentChatStreamViewProps };

export const AgentChatStreamDesktop: React.FC<AgentChatStreamViewProps> = (props) => {
  const {
    header,
    messages,
    emptyState,
    isLoading = false,
    loadingText = 'Loading live transactions & ledger history...',
    isProcessing = false,
    processingText = 'Agent Stock is checking warehouse ledgers...',
    chatInput = '',
    onChatInputChange = () => {},
    onSendMessage = (e) => e.preventDefault(),
    chatPhotos = [],
    onPhotoUpload = () => {},
    onCameraClick,
    inputPlaceholder = 'Ask Agent Stock or post a stock remark (Press Enter to send)...',
    onStockIn,
    onStockOut,
    onStockTransfer,
    onShowLiveStock,
    hideChatInput = false,
    selectedProduct = null,
    resolveDefaultLocations,
    onLoadOlderMessages,
    hasOlderMessages = false,
    loadingOlderMessages = false,
    streamContainerRef,
    bottomRef,
    showJumpBottom,
    unreadBelowCount,
    isCompactMode,
    expandedCards,
    toggleCompactMode,
    toggleCardExpanded,
    handleScroll,
    handleJumpToBottom,
    hasActions,
    variantUnitCache,
    currentUserName,
    cachedUserAvatar,
    chatSearch,
    renderedHeader,
    hasInlineSearchHeader,
  } = props;

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', width: '100%', backgroundColor: '#EFEAE2', position: 'relative', minWidth: 0, maxWidth: '100%', overflowX: 'hidden' }}>
      {renderedHeader}

      {chatSearch.isSearchOpen && (
        <AgentChatSearchBar
          variant="desktop"
          searchQuery={chatSearch.searchQuery}
          matchCount={chatSearch.matches.length}
          activeMatchIndex={chatSearch.activeMatchIndex}
          onChangeQuery={chatSearch.setSearchQuery}
          onNext={chatSearch.goNext}
          onPrev={chatSearch.goPrev}
          onClose={chatSearch.closeSearch}
        />
      )}

      {!hasInlineSearchHeader && !chatSearch.isSearchOpen && (
        <button
          type="button"
          data-testid="agent-stock-chat-search-btn"
          onClick={chatSearch.openSearch}
          title="Search messages in stream"
          aria-label="Search messages"
          style={{
            position: 'absolute',
            top: renderedHeader ? 70 : 12,
            right: 20,
            zIndex: 15,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '6px 12px',
            borderRadius: 20,
            border: '1px solid #CBD5E1',
            backgroundColor: 'rgba(255, 255, 255, 0.94)',
            color: '#334155',
            fontSize: 12,
            fontWeight: 600,
            cursor: 'pointer',
            boxShadow: '0 2px 6px rgba(15, 23, 42, 0.1)',
          }}
        >
          <Search size={14} color="#008069" />
          <span>Search messages</span>
        </button>
      )}

      <div ref={streamContainerRef} onScroll={handleScroll} className="stock-messages-stream" style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: '20px 32px', display: 'flex', flexDirection: 'column', minWidth: 0, maxWidth: '100%', boxSizing: 'border-box' }}>
        <div style={streamStyles.desktopMessagesWrapper}>
          {isLoading ? (
            <div className="transaction-skeleton-container" aria-label="Loading transactions">
              <div className="transaction-loading-indicator">
                <span className="transaction-pulse-dot" />
                <span>{loadingText}</span>
              </div>
              <div className="transaction-skeleton-bubble skeleton-inward">
                <div className="skeleton-header-row"><div className="stock-skeleton-shimmer skeleton-dot" /><div className="stock-skeleton-shimmer skeleton-title-1" /></div>
                <div className="stock-skeleton-shimmer skeleton-line-lg" /><div className="stock-skeleton-shimmer skeleton-line-sm" /><div className="stock-skeleton-shimmer skeleton-badge-btn" />
              </div>
              <div className="transaction-skeleton-bubble skeleton-outward">
                <div className="skeleton-header-row"><div className="stock-skeleton-shimmer skeleton-dot" /><div className="stock-skeleton-shimmer skeleton-title-2" /></div>
                <div className="stock-skeleton-shimmer skeleton-line-md" /><div className="stock-skeleton-shimmer skeleton-line-sm" /><div className="stock-skeleton-shimmer skeleton-badge-btn" />
              </div>
            </div>
          ) : messages.length === 0 ? (
            emptyState || (
              <div className="transaction-empty-state">
                <div style={{ fontSize: 40, marginBottom: 12 }}>⚡</div>
                <h3 className="transaction-empty-title">Stock Operations &amp; Ledger Stream</h3>
                <p className="transaction-empty-desc">Record quick Stock Inward, Outward, or Transfer using the executive toolbar below, or chat directly with Agent Stock.</p>
              </div>
            )
          ) : (
            <>
              {hasOlderMessages && onLoadOlderMessages && (
                <div style={streamStyles.loadOlderContainer}>
                  <button type="button" onClick={onLoadOlderMessages} disabled={loadingOlderMessages} style={{ ...streamStyles.loadOlderBtn, opacity: loadingOlderMessages ? 0.7 : 1, cursor: loadingOlderMessages ? 'not-allowed' : 'pointer' }} className="stock-load-older-btn">
                    {loadingOlderMessages ? 'Loading older transactions...' : '↑ Load older messages'}
                  </button>
                </div>
              )}
              {messages.map((msg, idx) => (
                <AgentChatMessageItem
                  key={msg.id || idx}
                  msg={msg}
                  prevMsg={idx > 0 ? messages[idx - 1] : null}
                  idx={idx}
                  isMobile={false}
                  isCompactMode={isCompactMode}
                  expandedCards={expandedCards}
                  toggleCardExpanded={toggleCardExpanded}
                  variantUnitCache={variantUnitCache}
                  currentUserName={currentUserName}
                  cachedUserAvatar={cachedUserAvatar}
                  streamProps={props}
                  isSearchMatch={chatSearch.matchIdSet.has(String(msg.id))}
                  isActiveSearchMatch={chatSearch.activeMatchId === String(msg.id)}
                />
              ))}
            </>
          )}

          {isProcessing && (
            <div className="stock-processing-indicator" style={streamStyles.processingIndicator}>
              <span className="transaction-pulse-dot" />
              <span>{processingText}</span>
            </div>
          )}

          <div ref={bottomRef} style={{ height: 1 }} />
        </div>
      </div>

      <button type="button" onClick={toggleCompactMode} className="stock-compact-toggle-btn" title={isCompactMode ? 'Switch to detailed cards' : 'Switch to compact cards'} style={{ position: 'absolute', top: header ? 72 : 16, right: 28, padding: '4px 12px', borderRadius: 20, backgroundColor: isCompactMode ? '#008069' : 'rgba(255, 255, 255, 0.92)', color: isCompactMode ? '#FFFFFF' : '#54656F', border: '1px solid rgba(0, 0, 0, 0.08)', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)', display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, cursor: 'pointer', zIndex: 20, backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', transition: 'all 0.15s ease' }}>
        {isCompactMode ? <Minimize2 size={13} color="#FFFFFF" /> : <Maximize2 size={13} color="#008069" />}
        <span>{isCompactMode ? 'Compact' : 'Detailed'}</span>
      </button>

      {showJumpBottom && (
        <button type="button" onClick={handleJumpToBottom} className="stock-jump-bottom-btn" title="Jump to latest transaction" style={{ ...streamStyles.jumpBottomBtn, position: 'absolute' }}>
          <ChevronDown size={22} color="#54656F" strokeWidth={2.5} />
          {unreadBelowCount > 0 && (
            <span style={{ position: 'absolute', top: -5, right: -5, backgroundColor: '#25D366', color: '#FFFFFF', borderRadius: '50%', minWidth: 18, height: 18, fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 4px', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }}>
              {unreadBelowCount}
            </span>
          )}
        </button>
      )}

      {(hasActions || !hideChatInput) && (
        <div className="stock-chat-bottom-container desktop" style={streamStyles.desktopBottomContainer}>
          {hasActions && (
            <div className="stock-action-pills-row" style={streamStyles.desktopActionPillsRow}>
              <StockActionBar
                product={selectedProduct}
                freezeProduct={Boolean(selectedProduct)}
                enableProductSearch={!selectedProduct}
                resolveDefaultLocations={resolveDefaultLocations}
                onTriggerOperation={(op) => {
                  if (op === 'STOCK_IN' && onStockIn) onStockIn(selectedProduct);
                  else if (op === 'STOCK_OUT' && onStockOut) onStockOut(selectedProduct);
                  else if (op === 'STOCK_TRANSFER' && onStockTransfer) onStockTransfer(selectedProduct);
                }}
                onShowLiveStock={onShowLiveStock ? () => onShowLiveStock(selectedProduct) : undefined}
                showStockIn={Boolean(onStockIn)}
                showStockOut={Boolean(onStockOut)}
                showStockTransfer={Boolean(onStockTransfer)}
                showLiveStock={Boolean(onShowLiveStock)}
                size="sm"
                style={{ flexWrap: 'nowrap' }}
              />
            </div>
          )}

          {!hideChatInput && (
            <form onSubmit={onSendMessage} className="stock-chat-form desktop-input-row" style={{ ...streamStyles.desktopInputForm, padding: hasActions ? '4px 20px 10px 20px' : '10px 20px' }}>
              {onCameraClick ? (
                <button type="button" style={{ ...streamStyles.desktopCameraLabel, border: 'none', background: 'none' }} title="Take inspection photo with camera" onClick={onCameraClick}>
                  <Camera size={19} />
                </button>
              ) : (
                <label style={streamStyles.desktopCameraLabel} title="Attach inspection photo">
                  <Camera size={19} />
                  <input type="file" accept="image/*" multiple style={{ display: 'none' }} onChange={onPhotoUpload} />
                </label>
              )}

              <input
                type="text"
                className="stock-chat-input"
                placeholder={inputPlaceholder}
                value={chatInput}
                onChange={(e) => onChatInputChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    if (chatInput.trim() || chatPhotos.length > 0) onSendMessage(e as any);
                  }
                }}
                style={streamStyles.desktopChatInput}
              />

              <button type="submit" disabled={!chatInput.trim() && chatPhotos.length === 0} title="Send (Enter)" style={{ width: 40, height: 40, borderRadius: '50%', backgroundColor: chatInput.trim() || chatPhotos.length > 0 ? '#008069' : '#E2E8F0', color: chatInput.trim() || chatPhotos.length > 0 ? '#FFFFFF' : '#94A3B8', border: 'none', cursor: chatInput.trim() || chatPhotos.length > 0 ? 'pointer' : 'default', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'background-color 0.15s ease', boxShadow: chatInput.trim() || chatPhotos.length > 0 ? '0 1px 3px rgba(0,128,105,0.3)' : 'none' }}>
                <Send size={18} />
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
};
