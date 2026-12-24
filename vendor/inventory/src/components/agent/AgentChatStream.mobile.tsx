import React, { useState } from 'react';
import { Camera, Send, Plus, Minus, ChevronDown, ArrowLeftRight, BarChart2, MessageSquare, Smile, LayoutGrid, Type, Paperclip, Mic, Search } from 'lucide-react';
import { AgentChatMessageItem } from './AgentChatMessageItem';
import { AgentChatSearchBar } from './AgentChatSearchBar';
import { streamStyles } from './AgentChatStream.styles';
import type { AgentChatStreamViewProps } from './useAgentChatStream';

export type { AgentChatStreamViewProps };

export const AgentChatStreamMobile: React.FC<AgentChatStreamViewProps> = (props) => {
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
    onStockIn,
    onStockOut,
    onStockTransfer,
    onShowLiveStock,
    hideChatInput = false,
    selectedProduct = null,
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

  const [mobileBottomMode, setMobileBottomMode] = useState<'actions' | 'chat'>('actions');

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', width: '100%', backgroundColor: '#EFEAE2', position: 'relative', minWidth: 0, maxWidth: '100%', overflowX: 'hidden' }}>
      {renderedHeader}

      {chatSearch.isSearchOpen && (
        <AgentChatSearchBar
          variant="mobile"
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
          title="Search messages"
          aria-label="Search messages"
          style={{
            position: 'absolute',
            top: renderedHeader ? 64 : 10,
            right: 12,
            zIndex: 15,
            width: 34,
            height: 34,
            borderRadius: '50%',
            border: '1px solid #CBD5E1',
            backgroundColor: 'rgba(255, 255, 255, 0.94)',
            color: '#008069',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 2px 6px rgba(15, 23, 42, 0.12)',
          }}
        >
          <Search size={16} />
        </button>
      )}

      <div ref={streamContainerRef} onScroll={handleScroll} className="stock-messages-stream" style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0, maxWidth: '100%', boxSizing: 'border-box' }}>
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
              <div style={{ fontSize: 36, marginBottom: 10 }}>⚡</div>
              <h3 className="transaction-empty-title">Quick Stock Operations &amp; Feed</h3>
              <p className="transaction-empty-desc">Record instant Stock In or Out using the 44px tap buttons below, or post a remark.</p>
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
                isMobile={true}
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

      <button type="button" onClick={toggleCompactMode} className="stock-compact-toggle-btn" title={isCompactMode ? 'Switch to detailed cards' : 'Switch to compact cards'} style={{ position: 'absolute', top: header ? 66 : 14, right: 14, padding: '4px 10px', borderRadius: 18, backgroundColor: isCompactMode ? '#008069' : 'rgba(255, 255, 255, 0.92)', color: isCompactMode ? '#FFFFFF' : '#54656F', border: '1px solid rgba(0, 0, 0, 0.08)', boxShadow: '0 2px 6px rgba(0, 0, 0, 0.1)', display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, fontWeight: 700, cursor: 'pointer', zIndex: 20, backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', transition: 'all 0.15s ease' }}>
        <LayoutGrid size={13} color={isCompactMode ? '#FFFFFF' : '#008069'} />
        <span>{isCompactMode ? 'Compact' : 'Detailed'}</span>
      </button>

      {showJumpBottom && (
        <button type="button" onClick={handleJumpToBottom} className="stock-jump-bottom-btn" title="Jump to latest transaction" style={{ position: 'absolute', bottom: 72, right: 18, width: 38, height: 38, borderRadius: '50%', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', boxShadow: '0 3px 10px rgba(0,0,0,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', zIndex: 20 }}>
          <ChevronDown size={20} color="#54656F" strokeWidth={2.5} />
          {unreadBelowCount > 0 && (
            <span style={{ position: 'absolute', top: -5, right: -5, backgroundColor: '#25D366', color: '#FFFFFF', borderRadius: '50%', minWidth: 18, height: 18, fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 4px', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }}>
              {unreadBelowCount}
            </span>
          )}
        </button>
      )}

      {(hasActions || !hideChatInput) && (
        mobileBottomMode === 'actions' && hasActions ? (
          <div className="stock-item-action-bar mobile-dock" style={{ padding: '8px 12px calc(8px + max(env(safe-area-inset-bottom, 0px), var(--sab, 0px))) 12px', backgroundColor: '#FFFFFF', display: 'flex', alignItems: 'center', gap: 8, borderTop: '1px solid #E2E8F0', zIndex: 10, flexShrink: 0, boxShadow: '0 -2px 10px rgba(0, 0, 0, 0.05)', boxSizing: 'border-box' }}>
            {onStockIn && (
              <button type="button" className="stock-in-btn" onClick={() => onStockIn(selectedProduct || undefined)} style={{ flex: 1, minWidth: 0, height: 44, backgroundColor: '#008069', color: '#FFFFFF', border: 'none', borderRadius: 12, padding: '0 8px', fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, whiteSpace: 'nowrap', boxShadow: '0 1px 3px rgba(0, 128, 105, 0.25)' }}>
                <Plus size={16} />
                <span>In</span>
              </button>
            )}
            {onStockOut && (
              <button type="button" className="stock-out-btn" onClick={() => onStockOut(selectedProduct || undefined)} style={{ flex: 1, minWidth: 0, height: 44, backgroundColor: '#DC2626', color: '#FFFFFF', border: 'none', borderRadius: 12, padding: '0 8px', fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, whiteSpace: 'nowrap', boxShadow: '0 1px 3px rgba(220, 38, 38, 0.25)' }}>
                <Minus size={16} />
                <span>Out</span>
              </button>
            )}
            {onStockTransfer && (
              <button type="button" className="stock-transfer-btn" onClick={() => onStockTransfer(selectedProduct || undefined)} style={{ flex: 1, minWidth: 0, height: 44, backgroundColor: '#007AFF', color: '#FFFFFF', border: 'none', borderRadius: 12, padding: '0 8px', fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, whiteSpace: 'nowrap', boxShadow: '0 1px 3px rgba(0, 122, 255, 0.25)' }}>
                <ArrowLeftRight size={16} />
                <span>Transfer</span>
              </button>
            )}
            {onShowLiveStock && (
              <button type="button" className="stock-live-btn" onClick={() => onShowLiveStock()} title="View Live Stock Breakdown" style={{ flex: 1, minWidth: 0, height: 44, backgroundColor: '#0D9488', color: '#FFFFFF', border: 'none', borderRadius: 12, padding: '0 8px', fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, whiteSpace: 'nowrap', boxShadow: '0 1px 3px rgba(13, 148, 136, 0.25)' }}>
                <BarChart2 size={16} />
                <span>Live Stock</span>
              </button>
            )}
            {!hideChatInput && (
              <button type="button" onClick={() => setMobileBottomMode('chat')} title="Open Chat Remark Input" style={{ width: 44, height: 44, backgroundColor: '#F1F5F9', border: '1px solid #E2E8F0', borderRadius: 12, color: '#0F172A', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}>
                <MessageSquare size={18} />
              </button>
            )}
          </div>
        ) : !hideChatInput ? (
          <form onSubmit={onSendMessage} className="stock-chat-form mobile-input" style={{ padding: '6px 8px calc(6px + max(env(safe-area-inset-bottom, 0px), var(--sab, 0px))) 8px', backgroundColor: '#F0F2F5', boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 8, borderTop: '1px solid #E2E8F0', zIndex: 10, flexShrink: 0 }}>
            <div style={{ flex: 1, minHeight: 46, backgroundColor: '#FFFFFF', borderRadius: 24, display: 'flex', alignItems: 'center', padding: '0 10px 0 12px', gap: 8, boxShadow: '0 1px 2px rgba(0, 0, 0, 0.08)', minWidth: 0 }}>
              <button type="button" title="Emojis" style={{ border: 'none', background: 'transparent', color: '#8696A0', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}><Smile size={24} /></button>
              <input type="text" className="stock-chat-input" placeholder="Message" value={chatInput} onChange={(e) => onChatInputChange(e.target.value)} style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', backgroundColor: 'transparent', fontSize: 16, color: '#111B21', padding: '8px 2px' }} />
              {hasActions && (
                <button type="button" onClick={() => setMobileBottomMode('actions')} title="Show Stock Action Pills" style={{ border: 'none', background: 'transparent', color: '#8696A0', padding: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}>
                  <LayoutGrid size={20} />
                </button>
              )}
              <button type="button" title="Text formatting" style={{ border: 'none', background: 'transparent', color: '#8696A0', padding: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}><Type size={20} /></button>
              <label style={{ cursor: 'pointer', padding: 2, color: '#8696A0', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: 0, flexShrink: 0 }} title="Attach file">
                <Paperclip size={20} />
                <input type="file" accept="image/*" multiple style={{ display: 'none' }} onChange={onPhotoUpload} />
              </label>
              {onCameraClick ? (
                <button type="button" style={{ cursor: 'pointer', padding: 2, color: '#8696A0', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: 0, flexShrink: 0, border: 'none', background: 'none' }} title="Take inspection photo with camera" onClick={onCameraClick}>
                  <Camera size={20} />
                </button>
              ) : (
                <label style={{ cursor: 'pointer', padding: 2, color: '#8696A0', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: 0, flexShrink: 0 }} title="Camera">
                  <Camera size={20} />
                  <input type="file" accept="image/*" capture="environment" multiple style={{ display: 'none' }} onChange={onPhotoUpload} />
                </label>
              )}
            </div>
            <button type="submit" title={chatInput.trim() || chatPhotos.length > 0 ? 'Send' : 'Voice Note'} style={{ width: 46, height: 46, borderRadius: '50%', backgroundColor: '#008069', color: '#FFFFFF', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 1px 3px rgba(0, 0, 0, 0.15)' }}>
              {chatInput.trim() || chatPhotos.length > 0 ? <Send size={19} /> : <Mic size={22} />}
            </button>
          </form>
        ) : null
      )}
    </div>
  );
};
