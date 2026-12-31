import React, { useEffect, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import {
  ConfirmModal,
  Orders3DIcon,
  RFQ3DIcon,
  PurchaseOrder3DIcon,
  Chat3DIcon,
  Group3DIcon,
  Contacts3DIcon,
  resolveMediaUrl,
} from '@geeksman/core-ui';
import { WhatsAppChatRoom, isImageAvatarUrl } from '@geeksman/comments';
import { ChatControllerState } from '../hooks/useChatController';
import { ChannelItem } from '../types/chat';
import { renderChannel3DAvatar } from '../utils/filterTabs';
import { OutboxStatusBanner } from './OutboxStatusBanner';
import { useForwardMessage } from '../hooks/useForwardMessage';
import { ForwardMessageModal } from './ForwardMessageModal';

export interface SamwadChatRoomViewProps {
  chat: ChatControllerState;
  channelMeta?: ChannelItem | null;
  isMobile?: boolean;
  onRefreshStaff?: () => void;
  isRefreshingStaff?: boolean;
  onSearchStaff?: (query: string) => void;
  backUrl?: string;
}

export const SamwadChatRoomView: React.FC<SamwadChatRoomViewProps> = ({
  chat,
  channelMeta,
  isMobile = false,
  onRefreshStaff,
  isRefreshingStaff,
  onSearchStaff,
}) => {
  const channelId = chat.channelId || '';
  const title = chat.channelTitleOverride || channelMeta?.title || 'Chat Conversation';
  const isGroup = channelMeta ? channelMeta.type === 'group' || chat.channelIsGroup : chat.channelIsGroup;

  const resolvedSubtitle =
    channelMeta?.type === 'order'
      ? 'Automated Order Channel'
      : isGroup
        ? `${chat.channelMembers.length} participants`
        : chat.isOrderChannel
          ? 'Warehouse Picking Dispatch'
          : chat.subtitle || 'online';

  const avatarText = isGroup
    ? (chat.channelIsGroup ? chat.groupAvatarIconEmoji : (channelMeta?.avatarText || '👥'))
    : (channelMeta?.avatarText || (chat.isOrderChannel ? '📦' : title.slice(0, 2).toUpperCase()));
  const avatarBg = isGroup
    ? (chat.channelIsGroup ? chat.groupAvatarBgColor : (channelMeta?.avatarBg || '#DCFCE7'))
    : (channelMeta?.avatarBg || (chat.isOrderChannel ? '#E0F2FE' : '#DCFCE7'));

  const resolvedAvatarIcon = (() => {
    if (isGroup) {
      if (isImageAvatarUrl(avatarText)) {
        return (
          <img
            src={resolveMediaUrl(avatarText)}
            alt={title}
            style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }}
          />
        );
      }
      if (avatarText && avatarText !== '👥') {
        return undefined;
      }
      return <Group3DIcon size={76} />;
    }
    if (channelMeta) {
      return renderChannel3DAvatar(channelMeta, 34);
    }
    if (chat.ticketType === 'order_chat' || chat.referenceType === 'sales_order' || chat.referenceType === 'order' || chat.isOrderChannel) {
      return <Orders3DIcon size={36} />;
    }
    if (chat.ticketType === 'rfq_chat' || chat.referenceType === 'rfq') {
      return <RFQ3DIcon size={36} />;
    }
    if (chat.isPurchaseChannel) {
      return <PurchaseOrder3DIcon size={36} />;
    }
    if (channelId.startsWith('tkt-') || channelId.startsWith('ticket-')) {
      return <Chat3DIcon size={36} />;
    }
    if (chat.channelIsGroup) {
      if (chat.groupAvatarIconEmoji && chat.groupAvatarIconEmoji !== '👥') {
        return <span style={{ fontSize: '26px', lineHeight: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{chat.groupAvatarIconEmoji}</span>;
      }
      return <Group3DIcon size={34} />;
    }
    return <Contacts3DIcon size={36} />;
  })();

  const containerRef = useRef<HTMLDivElement>(null);
  const [isAtTop, setIsAtTop] = useState(false);
  const forward = useForwardMessage(channelId);

  useEffect(() => {
    setIsAtTop(false);
    const el = containerRef.current;
    if (!el) return;
    const handleScroll = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (!target || target.scrollHeight <= target.clientHeight + 20) return;
      setIsAtTop(target.scrollTop <= 24);
    };
    el.addEventListener('scroll', handleScroll, { capture: true, passive: true });
    return () => el.removeEventListener('scroll', handleScroll, { capture: true });
  }, [chat.channelId]);

  return (
    <div ref={containerRef} style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
      <OutboxStatusBanner
        summary={chat.outboxSummary}
        isFlushing={chat.outboxSummary?.isFlushing}
        onRetry={chat.onRetryOutbox}
        compact={true}
      />
      {chat.hasOlderMessages && isAtTop && (
        <div style={{ position: 'absolute', top: 64, left: 0, right: 0, zIndex: 30, display: 'flex', justifyContent: 'center', padding: '4px 0', pointerEvents: 'none' }}>
          <button
            onClick={chat.onLoadOlderMessages}
            disabled={chat.loadingOlderMessages}
            type="button"
            data-testid="load-older-messages-btn"
            style={{
              pointerEvents: 'auto',
              fontSize: '0.8rem',
              color: '#2563EB',
              backgroundColor: '#EFF6FF',
              border: '1px solid #BFDBFE',
              borderRadius: '9999px',
              cursor: chat.loadingOlderMessages ? 'default' : 'pointer',
              padding: '6px 14px',
              opacity: chat.loadingOlderMessages ? 0.6 : 1,
              fontWeight: 500,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.06)',
            }}
          >
            {chat.loadingOlderMessages ? <RefreshCw size={13} className="animate-spin" /> : 'Load older messages'}
          </button>
        </div>
      )}

      <WhatsAppChatRoom
        key={channelId}
        autoFocus={!isMobile}
        channelId={channelId}
        title={title}
        enableImageEditor={true}
        enableDocumentViewer={true}
        subtitle={resolvedSubtitle}
        avatarText={avatarText}
        avatarIcon={resolvedAvatarIcon}
        avatarBg={avatarBg}
        isGroup={isGroup}
        isAdmin={chat.channelIsAdmin}
        canDeleteGroup={chat.channelCanDeleteGroup}
        onUpdateGroupInfo={chat.onUpdateGroupInfo}
        onUploadGroupIcon={chat.onUploadGroupIcon}
        groupSettings={chat.channelGroupSettings}
        onUpdateGroupSettings={chat.onUpdateGroupSettings}
        onDeleteGroup={chat.onDeleteGroup}
        onDeleteChat={chat.onDeleteChat}
        onDeleteChatForMe={chat.onDeleteChatForMe}
        onClearChat={chat.onClearChat}
        onDeleteMessage={chat.onDeleteMessage}
        onForwardMessage={forward.openForwardModal}
        onToggleDiscardMessage={chat.onToggleDiscardMessage}
        onRetryMessage={chat.onRetryMessage}
        isOrder={chat.isOrderChannel}
        orderCode={chat.orderCode || (title.includes('•') ? title.split('•')[0].trim() : title)}
        customerName={chat.customerName}
        orderStatus={chat.orderStatus}
        totalAmount={chat.totalAmount}
        shippingAddress={chat.shippingAddress}
        orderDate={chat.orderDate}
        orderItems={chat.orderItems}
        messages={chat.mergedMessages}
        currentUserId={chat.currentUserId || 'usr-self'}
        members={chat.channelMembers}
        groupDescription={chat.channelGroupDescription}
        createdAt={chat.channelCreatedAt}
        staffList={chat.staffList}
        onAddParticipants={chat.onAddParticipants}
        onRemoveMember={chat.onRemoveMember}
        onSelectMember={chat.onSelectMember}
        onExitGroup={chat.onExitGroup}
        onRefreshStaff={onRefreshStaff}
        isRefreshingStaff={isRefreshingStaff}
        onSearchStaff={onSearchStaff}
        onBack={chat.onBack}
        onSendMessage={(text, replyToMsgId) => chat.onSendMessage(text, undefined, undefined, replyToMsgId)}
        onSendImage={(url, caption, replyToMsgId, file, photos) =>
          chat.onSendMessage(caption || '', url, file, replyToMsgId, file?.type || 'image/jpeg', photos)
        }
        onSendDocument={(url, fileName, replyToMsgId, file) => {
          const sizeKb = file ? Math.round(file.size / 1024) : 0;
          const text = `📎 Document: ${fileName}${sizeKb ? ` (${sizeKb} KB)` : ''}`;
          chat.onSendMessage(text, url, file, replyToMsgId, file?.type || 'application/octet-stream');
        }}
        onSendVoiceNote={(fileOrSec, sec) => {
          if (fileOrSec instanceof File) {
            chat.onSendMessage(`🎤 Voice note (${sec || 0}s)`, undefined, fileOrSec, undefined, 'audio/webm');
          } else {
            chat.onSendMessage(`🎤 Voice note (${fileOrSec}s)`);
          }
        }}
        onAttachOptionClick={chat.onAttachOptionClick}
        onSearchMessages={chat.onSearchMessages}
        onEnsureMessageVisible={chat.onEnsureMessageVisible}
      />

      <ConfirmModal
        key={chat.deleteConfirmMsgId || 'delete-confirm'}
        isOpen={Boolean(chat.deleteConfirmMsgId)}
        title="Delete message?"
        message="Are you sure you want to delete this message? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        onConfirm={chat.onConfirmDelete}
        onCancel={chat.onCancelDeleteMessage}
      />

      <ForwardMessageModal
        key={forward.forwardingMessage?.id || 'forward-modal'}
        isOpen={Boolean(forward.forwardingMessage)}
        isMobile={isMobile}
        message={forward.forwardingMessage}
        channels={forward.channels}
        loading={forward.loadingChannels}
        submitting={forward.submitting}
        searchQuery={forward.searchQuery}
        selectedIds={forward.selectedIds}
        onSearchChange={forward.setSearchQuery}
        onToggleChannel={forward.toggleChannel}
        onConfirm={forward.confirmForward}
        onClose={forward.closeForwardModal}
      />
    </div>
  );
};
