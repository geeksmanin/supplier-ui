import React from 'react';
import { CheckCheck } from 'lucide-react';
import { cleanSnippetText } from '@geeksman/comments';
import { AgentAvatar } from './AgentAvatar';
import { VerifiedBlueTick } from './VerifiedBlueTick';
import { renderChannel3DAvatar } from '../utils/filterTabs';
import { formatWhatsAppTime } from '../utils/formatTime';
import { ChannelItem } from '../types/chat';

export interface HomeChannelRowProps {
  channel: ChannelItem;
  isSelected?: boolean;
  rowClassName?: string;
  onClick: () => void;
  rowStyle: React.CSSProperties;
  avatarStyle: React.CSSProperties;
  detailsStyle: React.CSSProperties;
  topLineStyle: React.CSSProperties;
  titleStyle: React.CSSProperties;
  bottomLineStyle: React.CSSProperties;
  snippetContainerStyle: React.CSSProperties;
  snippetTextStyle: React.CSSProperties;
  timeStyle: React.CSSProperties;
  unreadBadgeStyle: React.CSSProperties;
}

export const HomeChannelRow: React.FC<HomeChannelRowProps> = ({
  channel,
  isSelected = false,
  rowClassName = 'channel-row-item',
  onClick,
  rowStyle,
  avatarStyle,
  detailsStyle,
  topLineStyle,
  titleStyle,
  bottomLineStyle,
  snippetContainerStyle,
  snippetTextStyle,
  timeStyle,
  unreadBadgeStyle,
}) => {
  return (
    <div
      className={rowClassName}
      data-channel-id={channel.id}
      style={{
        ...rowStyle,
        backgroundColor: isSelected ? 'var(--bg-selected, #F0F2F5)' : 'var(--bg-surface, #FFFFFF)',
      }}
      onClick={onClick}
    >
      {channel.isAgent || channel.isVerified ? (
        <AgentAvatar
          size={36}
          icon={channel.avatarIcon}
          bg={channel.avatarBg}
          isVerified={channel.isVerified}
          style={{ marginRight: '10px' }}
        />
      ) : (
        <div
          style={{
            ...avatarStyle,
            backgroundColor: channel.avatarBg,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          {renderChannel3DAvatar(channel, 22)}
        </div>
      )}

      <div style={detailsStyle}>
        <div style={topLineStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0, flex: 1 }}>
            <span style={titleStyle}>{channel.title}</span>
            {Boolean(channel.openCount && channel.openCount > 0) && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.70rem',
                  fontWeight: 700,
                  color: 'var(--color-warning-dark, #B45309)',
                  backgroundColor: 'var(--bg-warning-light, #FEF3C7)',
                  border: '1px solid var(--border-warning, #FDE68A)',
                  padding: '1px 7px',
                  borderRadius: '10px',
                  flexShrink: 0,
                }}
              >
                🟡 {channel.openCount} Open
              </span>
            )}
            {channel.isVerified && <VerifiedBlueTick size={15} style={{ flexShrink: 0 }} />}
            {channel.isAgent && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  fontSize: '0.62rem',
                  fontWeight: 700,
                  color: 'var(--color-info, #007AFF)',
                  backgroundColor: 'rgba(0, 122, 255, 0.08)',
                  padding: '1px 6px',
                  borderRadius: '6px',
                  border: '1px solid rgba(0, 122, 255, 0.2)',
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  flexShrink: 0,
                }}
              >
                AI
              </span>
            )}
            {channel.callerPhone && (
              <span
                style={{
                  fontSize: '0.68rem',
                  color: 'var(--color-info-dark, #0369a1)',
                  backgroundColor: 'var(--bg-info-light, #e0f2fe)',
                  padding: '1px 5px',
                  borderRadius: '4px',
                  fontWeight: 600,
                  flexShrink: 0,
                }}
              >
                📞 {channel.callerPhone}
              </span>
            )}
            {channel.businessCode && (
              <span
                style={{
                  fontSize: '0.68rem',
                  color: 'var(--text-muted, #475569)',
                  backgroundColor: 'var(--bg-muted, #f1f5f9)',
                  padding: '1px 5px',
                  borderRadius: '4px',
                  flexShrink: 0,
                }}
              >
                {channel.businessCode}
              </span>
            )}
          </div>
        </div>

        <div style={bottomLineStyle}>
          <div style={snippetContainerStyle}>
            {channel.isRead && !channel.isAgent && (
              <CheckCheck size={16} color="#53BDEB" style={{ marginRight: '4px', flexShrink: 0 }} />
            )}
            <span style={snippetTextStyle}>{cleanSnippetText(channel.subtitle)}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
            {Boolean(channel.timestamp) && (
              <span
                style={{
                  ...timeStyle,
                  color: (channel.unreadCount || 0) > 0 ? 'var(--color-primary-bright, #25D366)' : 'var(--text-muted, #667781)',
                }}
              >
                {channel.timestamp === 'AI' ? 'AI' : formatWhatsAppTime(channel.timestamp)}
              </span>
            )}
            {(channel.unreadCount || 0) > 0 && <span style={unreadBadgeStyle}>{channel.unreadCount}</span>}
          </div>
        </div>
      </div>
    </div>
  );
};
