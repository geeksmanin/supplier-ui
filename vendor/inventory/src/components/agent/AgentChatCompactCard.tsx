import React from 'react';
import { Camera, ChevronDown } from 'lucide-react';
import { resolveMediaUrl } from '@geeksman/core-ui';
import { StockVoucherStatusBadge } from './StockVoucherStatusBadge';
import { formatCardTimestamp } from '../../utils/chatDateUtils';
import { getInitials, streamStyles } from './AgentChatStream.styles';
import type { ParsedChatMessageCard } from '../../utils/agentChatMessageParser';

interface AgentChatCompactCardProps {
  cardId: string;
  parsed: ParsedChatMessageCard;
  isMobile: boolean;
  bubbleBg: string;
  bubbleAlign: 'flex-start' | 'flex-end' | 'center';
  maxWidth: string;
  borderStyle: React.CSSProperties;
  locText: string;
  onExpand: (cardId: string) => void;
  onRetry?: () => void;
}

export const AgentChatCompactCard: React.FC<AgentChatCompactCardProps> = ({
  cardId,
  parsed,
  isMobile,
  bubbleBg,
  bubbleAlign,
  maxWidth,
  borderStyle,
  locText,
  onExpand,
  onRetry,
}) => {
  const {
    fromSelf,
    photos,
    timeStr,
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
    locationName,
    destLocationName,
    runningBal,
    isRecent,
    errMsg,
  } = parsed;

  return (
    <div
      className={`stock-chat-bubble stock-voucher-card ${isRecent ? 'transaction-new-highlight' : ''}`}
      onClick={() => onExpand(cardId)}
      title={isMobile ? 'Tap to view full voucher details' : 'Click to view full voucher details'}
      style={{
        backgroundColor: bubbleBg,
        alignSelf: bubbleAlign,
        padding: isMobile ? '7px 12px' : '8px 14px',
        borderRadius: isTransfer ? 10 : fromSelf ? '10px 2px 10px 10px' : '2px 10px 10px 10px',
        width: 'fit-content',
        maxWidth,
        boxShadow: '0 1px 0.5px rgba(11,20,26,0.13)',
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        cursor: 'pointer',
        overflow: 'hidden',
        boxSizing: 'border-box',
        ...borderStyle,
      }}
    >
      <div style={streamStyles.compactHeaderRow}>
        <div style={streamStyles.compactHeaderLeft}>
          <div style={{ ...streamStyles.senderAvatarWrap, width: 20, height: 20, fontSize: 9, backgroundColor: fromSelf ? '#008069' : '#0284C7' }}>
            {senderAvatar ? (
              <img src={resolveMediaUrl(senderAvatar)} alt="" style={streamStyles.senderAvatarImg} onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }} />
            ) : (
              <span>{getInitials(senderName)}</span>
            )}
          </div>
          <span style={{ ...streamStyles.senderName, fontSize: isMobile ? 11 : 11.5, color: fromSelf ? '#008069' : '#0284C7', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {senderName}
          </span>
        </div>
        <div style={streamStyles.compactHeaderTime}>
          {(locationName || destLocationName) && (
            <span style={{ fontSize: isMobile ? 10 : 10.5, color: '#64748B', display: 'inline-flex', alignItems: 'center', gap: 2, maxWidth: isMobile ? 120 : 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginRight: 2 }} title={locText}>
              📍 {locText}
            </span>
          )}
          <ChevronDown size={isMobile ? 13 : 14} color="#8696A0" />
        </div>
      </div>
      <div style={streamStyles.compactMetricsRow}>
        <div style={streamStyles.compactMetricsWrap}>
          <span style={{ fontWeight: 700, fontSize: isMobile ? 12 : 12.5, color: isInward ? '#008069' : isOutward ? '#DC2626' : '#0284C7', backgroundColor: isInward ? 'rgba(0,128,105,0.1)' : isOutward ? 'rgba(220,38,38,0.1)' : 'rgba(2,132,199,0.1)', padding: isMobile ? '2px 6px' : '2px 8px', borderRadius: 4 }}>
            {isInward ? '+' : isOutward ? '-' : '➔ '}
            {Number(qty).toLocaleString()} {unit}
          </span>
          {runningBal !== undefined && runningBal !== null && <span style={streamStyles.compactBalText}>Bal: {Number(runningBal).toLocaleString()}</span>}
        </div>
        <div style={streamStyles.compactFooterRight}>
          {photos && photos.length > 0 && (
            <span style={streamStyles.compactPhotoCount}>
              <Camera size={isMobile ? 11 : 13} />
              <span>{photos.length}</span>
            </span>
          )}
          <StockVoucherStatusBadge status={voucherStatus} error={errMsg} onRetry={onRetry} size="sm" />
          {!isPending && !isFailed && timeStr && (
            <span style={streamStyles.compactFooterTime}>{formatCardTimestamp(timeStr)}</span>
          )}
        </div>
      </div>
    </div>
  );
};
