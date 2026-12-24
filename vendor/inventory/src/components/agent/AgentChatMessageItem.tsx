import React from 'react';
import { Camera, ChevronDown, CheckCheck } from 'lucide-react';
import { CachedImage } from '@geeksman/core-ui';
import { EphemeralLiveStockCard } from './EphemeralLiveStockCard';
import { EphemeralSettingsCard } from './EphemeralSettingsCard';
import { StockOperationCard } from './StockOperationCard';
import { StockVoucherStatusBadge } from './StockVoucherStatusBadge';
import { AgentChatCompactCard } from './AgentChatCompactCard';
import { AgentChatVoucherBody } from './AgentChatVoucherBody';
import { AgentChatFormattedText } from './AgentChatFormattedText';
import { isSameDay, formatDateDivider, formatCardTimestamp } from '../../utils/chatDateUtils';
import { isRealProductObject } from '../../utils/stockVoucherHelpers';
import { parseChatMessageCard } from '../../utils/agentChatMessageParser';
import { getInitials, streamStyles } from './AgentChatStream.styles';
import { AgentChatMessage, AgentChatStreamProps } from './AgentChatStream.types';

interface AgentChatMessageItemProps {
  msg: AgentChatMessage;
  prevMsg: AgentChatMessage | null;
  idx: number;
  isMobile: boolean;
  isCompactMode: boolean;
  expandedCards: Record<string, boolean>;
  toggleCardExpanded: (cardId: string) => void;
  variantUnitCache: Map<string, string>;
  currentUserName: string;
  cachedUserAvatar: string | null;
  streamProps: AgentChatStreamProps;
  isSearchMatch?: boolean;
  isActiveSearchMatch?: boolean;
}

export const AgentChatMessageItem: React.FC<AgentChatMessageItemProps> = ({
  msg,
  prevMsg,
  idx,
  isMobile,
  isCompactMode,
  expandedCards,
  toggleCardExpanded,
  variantUnitCache,
  currentUserName,
  cachedUserAvatar,
  streamProps,
  isSearchMatch = false,
  isActiveSearchMatch = false,
}) => {
  const {
    selectedProduct,
    productsList = [],
    locationsList = [],
    agentSettings,
    resolveDefaultLocations,
    onFetchLocations,
    onSearchProducts,
    onFetchStockBreakdown,
    onExecuteMovement,
    onDismissEphemeral,
    onZoomPhoto,
    onStockIn,
    onStockOut,
    onStockTransfer,
    onShowLiveStock,
    onSaveSettings,
    onOpenProductDrilldown,
    hideProductHeader,
  } = streamProps;

  const msgTime = msg.timestamp || msg.created_at || msg.metadata?.timestamp;
  const prevTime = prevMsg ? prevMsg.timestamp || prevMsg.created_at || prevMsg.metadata?.timestamp : null;
  const showDateDivider = Boolean(msgTime && (!prevTime || !isSameDay(msgTime, prevTime)));
  const dateDividerText = showDateDivider && msgTime ? formatDateDivider(msgTime) : '';
  const dateDividerEl =
    showDateDivider && dateDividerText ? (
      <div className="whatsapp-date-divider-row" style={streamStyles.dateDividerRow}>
        <span className="whatsapp-date-divider-pill" style={streamStyles.dateDividerPill}>
          {dateDividerText}
        </span>
      </div>
    ) : null;

  if (msg.type === 'ephemeral_stock_operation') {
    const rawProd = (msg as any).product || selectedProduct || null;
    const targetProd = isRealProductObject(rawProd) ? rawProd : null;
    return (
      <React.Fragment key={msg.id || idx}>
        {dateDividerEl}
        <StockOperationCard
          initialOperation={(msg as any).operation || 'STOCK_IN'}
          initialProduct={targetProd}
          isProductLocked={Boolean(targetProd)}
          freezeProductSelection={Boolean(targetProd)}
          productsList={productsList}
          locationsList={locationsList}
          agentSettings={agentSettings}
          isPhotoMandatory={agentSettings?.is_photo_mandatory}
          isBalancePhotoMandatory={agentSettings?.is_balance_photo_mandatory}
          isReferenceMandatory={agentSettings?.is_reference_mandatory}
          isNarrationMandatory={agentSettings?.is_narration_mandatory}
          isOnlyDefaultLocationAllowed={agentSettings?.only_default_location_allowed}
          resolveDefaultLocations={resolveDefaultLocations}
          onFetchLocations={onFetchLocations}
          onSearchProducts={onSearchProducts}
          onFetchStockBreakdown={onFetchStockBreakdown}
          onSubmit={async (payload) => {
            if (onExecuteMovement) {
              const res = await onExecuteMovement(payload);
              if (onDismissEphemeral) onDismissEphemeral(msg.id);
              return res;
            }
          }}
          onClose={onDismissEphemeral ? () => onDismissEphemeral(msg.id) : () => { }}
          onZoomPhoto={onZoomPhoto}
        />
      </React.Fragment>
    );
  }

  if (msg.type === 'ephemeral_live_stock') {
    const liveProd = (msg as any).product;
    return (
      <React.Fragment key={msg.id || idx}>
        {dateDividerEl}
        <EphemeralLiveStockCard
          product={liveProd || null}
          breakdown={(msg as any).breakdown || null}
          isLoading={Boolean((msg as any).isLoading)}
          timestamp={msg.timestamp || msg.created_at}
          onDismiss={onDismissEphemeral ? () => onDismissEphemeral(msg.id) : undefined}
          onStockIn={onStockIn ? () => onStockIn(liveProd || undefined) : undefined}
          onStockOut={onStockOut ? () => onStockOut(liveProd || undefined) : undefined}
          onStockTransfer={onStockTransfer ? () => onStockTransfer(liveProd || undefined) : undefined}
          onSelectProduct={(p) => onShowLiveStock && onShowLiveStock(p as any)}
          productsList={productsList}
          onSearchProducts={onSearchProducts}
          onFetchStockBreakdown={onFetchStockBreakdown}
        />
      </React.Fragment>
    );
  }

  if (msg.type === 'ephemeral_settings') {
    return (
      <React.Fragment key={msg.id || idx}>
        {dateDividerEl}
        <EphemeralSettingsCard
          settings={(msg as any).settings || agentSettings || null}
          locationsList={locationsList}
          timestamp={msg.timestamp || msg.created_at}
          onDismiss={onDismissEphemeral ? () => onDismissEphemeral(msg.id) : undefined}
          onSave={async (newSettings) => (onSaveSettings ? onSaveSettings(newSettings) : false)}
        />
      </React.Fragment>
    );
  }

  const parsed = parseChatMessageCard({
    msg,
    productsList,
    locationsList,
    agentSettings,
    variantUnitCache,
    currentUserName,
    cachedUserAvatar,
  });
  const {
    meta,
    fromSelf,
    photos,
    timeStr,
    textContent,
    hasTextMovementDetails,
    isVoucher,
    variantId,
    senderName,
    senderAvatar,
    isPending,
    isFailed,
    voucherStatus,
    isInward,
    isOutward,
    isTransfer,
    qty,
    unit,
    itemName,
    locId,
    locationName,
    destLocId,
    destLocationName,
    batch,
    runningBal,
    refNumber,
    resolvedNarration,
    isRecent,
    errMsg,
    retryClientMsgId,
  } = parsed;

  const handleRetryMovement: (() => void) | undefined =
    isFailed && onExecuteMovement
      ? () => {
        onExecuteMovement({
          operation: meta?.operation || msg.operation || 'STOCK_IN',
          variant_id: variantId,
          quantity: qty,
          unit_name: unit,
          item_name: itemName,
          sku_code: (msg as any).sku_code || meta?.sku_code,
          location_id: locId,
          location_name: locationName,
          destination_location_id: destLocId,
          destination_location_name: destLocationName,
          batch_code: batch || 'DEFAULT',
          narration: resolvedNarration,
          reference_number: refNumber,
          photos,
          balance_photos: parsed.balancePhotos,
          client_msg_id: retryClientMsgId,
        });
      }
      : undefined;

  let bubbleAlign: 'flex-start' | 'flex-end' | 'center' = fromSelf ? 'flex-end' : 'flex-start';
  let bubbleBg = fromSelf ? '#D9FDD3' : '#FFFFFF';
  let borderStyle: React.CSSProperties = {};
  if (isVoucher) {
    if (isInward) {
      bubbleAlign = 'flex-start';
      bubbleBg = '#E7F7ED';
      borderStyle = { borderLeft: '4px solid #008069' };
    } else if (isOutward) {
      bubbleAlign = 'flex-end';
      bubbleBg = '#FDE8E8';
      borderStyle = { borderRight: '4px solid #DC2626' };
    } else if (isTransfer) {
      bubbleAlign = 'center';
      bubbleBg = '#E0F2FE';
      borderStyle = { borderTop: '2px solid #0284C7', borderBottom: '2px solid #0284C7', margin: '4px auto' };
    }
  }

  const cardId = String(msg.id || idx);
  const shouldRenderCompact = isVoucher && isCompactMode && !expandedCards[cardId];
  const maxWidth = isTransfer
    ? isMobile
      ? 'min(340px, 88%)'
      : 'min(340px, 68%)'
    : isMobile
      ? 'min(300px, 84%)'
      : 'min(310px, 62%)';
  const locText = isTransfer && destLocationName ? `${locationName || 'Source'} ➔ ${destLocationName}` : locationName || destLocationName;

  const matchOutline = isActiveSearchMatch ? '2px solid #F59E0B' : isSearchMatch ? '1px solid #FCD34D' : undefined;
  if (shouldRenderCompact) {
    return (
      <React.Fragment key={cardId}>
        {dateDividerEl}
        <div
          data-agent-msg-id={cardId}
          style={{ display: 'flex', flexDirection: 'column', alignItems: bubbleAlign, borderRadius: 12, outline: matchOutline, backgroundColor: isActiveSearchMatch ? 'rgba(254, 243, 199, 0.45)' : undefined }}
        >
          <AgentChatCompactCard cardId={cardId} parsed={parsed} isMobile={isMobile} bubbleBg={bubbleBg} bubbleAlign={bubbleAlign} maxWidth={maxWidth} borderStyle={borderStyle} locText={locText} onExpand={toggleCardExpanded} onRetry={handleRetryMovement} />
        </div>
      </React.Fragment>
    );
  }

  return (
    <React.Fragment key={cardId}>
      {dateDividerEl}
      <div
        data-agent-msg-id={cardId}
        className={`stock-chat-bubble ${isVoucher ? 'stock-voucher-card' : ''} ${isRecent ? 'transaction-new-highlight' : ''}`}
        style={{ backgroundColor: bubbleBg, alignSelf: bubbleAlign, padding: isMobile ? '7px 10px' : '8px 12px', borderRadius: isTransfer ? (isMobile ? 10 : 12) : fromSelf ? '10px 2px 10px 10px' : '2px 10px 10px 10px', width: 'fit-content', maxWidth, boxShadow: '0 1px 0.5px rgba(11,20,26,0.13)', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: isMobile ? 4 : 4, overflow: 'hidden', boxSizing: 'border-box', outline: isActiveSearchMatch ? '2px solid #F59E0B' : isSearchMatch ? '1px solid #FCD34D' : undefined, ...borderStyle }}
      >
        <div style={streamStyles.senderHeaderRow}>
          <div style={{ ...streamStyles.senderAvatarWrap, backgroundColor: fromSelf ? '#008069' : '#0284C7' }}>
            {senderAvatar ? <CachedImage src={senderAvatar} alt="" style={streamStyles.senderAvatarImg} onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }} /> : <span>{getInitials(senderName)}</span>}
          </div>
          <span style={{ ...streamStyles.senderName, color: fromSelf ? '#008069' : '#0284C7' }}>{senderName}</span>
          {(locationName || destLocationName) && (
            <span style={{ fontSize: isMobile ? 10.5 : 11, color: '#64748B', display: 'inline-flex', alignItems: 'center', gap: 2, maxWidth: isMobile ? 180 : 240, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={locText}>
              • 📍 {locText}
            </span>
          )}
          {isCompactMode && isVoucher && (
            <button type="button" onClick={(e) => { e.stopPropagation(); toggleCardExpanded(cardId); }} title="Collapse to compact card" style={streamStyles.collapseCardBtn}>
              <ChevronDown size={isMobile ? 14 : 15} style={{ transform: 'rotate(180deg)' }} />
            </button>
          )}
        </div>

        {photos && photos.length > 0 && !isVoucher && (
          <div style={streamStyles.photosGalleryWrap}>
            {photos.map((pUrl, pIdx) => (
              <div key={pIdx} style={streamStyles.galleryThumbBox} onClick={() => onZoomPhoto && onZoomPhoto(pUrl)} title="Click to view full photo proof">
                <Camera size={22} color="#8696A0" style={streamStyles.cameraCenter} />
                <CachedImage src={pUrl} alt={`Proof ${pIdx + 1}`} style={streamStyles.photoThumbImg} onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }} />
              </div>
            ))}
          </div>
        )}

        {textContent && (!isVoucher || !hasTextMovementDetails) ? (
          <div style={streamStyles.textContentWrap}>
            <AgentChatFormattedText text={textContent} />
          </div>
        ) : null}

        {isVoucher && (
          <AgentChatVoucherBody
            msg={msg}
            parsed={parsed}
            isMobile={isMobile}
            hideProductHeader={hideProductHeader}
            selectedProduct={selectedProduct}
            onZoomPhoto={onZoomPhoto}
            onOpenProductDrilldown={onOpenProductDrilldown}
          />
        )}

        {(isVoucher || timeStr || voucherStatus === 'pending' || voucherStatus === 'failed') && (
          <div style={streamStyles.cardFooterTimestamp}>
            {(isVoucher || voucherStatus === 'pending' || voucherStatus === 'failed') && (
              <StockVoucherStatusBadge
                status={voucherStatus}
                error={errMsg}
                onRetry={
                  isVoucher
                    ? handleRetryMovement
                    : streamProps.onRetryMessage
                      ? () => streamProps.onRetryMessage!(String(msg.id))
                      : undefined
                }
                size="sm"
              />
            )}
            {timeStr && <span>{formatCardTimestamp(timeStr)}</span>}
            {!isVoucher && voucherStatus !== 'pending' && voucherStatus !== 'failed' && (
              <CheckCheck size={isMobile ? 13 : 14} color="#53BDEB" />
            )}
          </div>
        )}
      </div>
    </React.Fragment>
  );
};
