import React, { useState } from 'react';
import { CheckCircle2, Clock } from 'lucide-react';
import { getCurrentUser, ImageLightboxModal, resolveMediaUrl } from '@geeksman/core-ui';
import { WhatsAppMessageBubble } from '@geeksman/comments';
import { TaskTicketItem, TaskUpdateEntry } from '../hooks/useStaffTaskAgent';
import { ParsedTaskItem } from '../../utils/incomingStockParser';
import { parseTaskMessageWithRegistry } from '../../utils/taskMessageParserRegistry';
import { IncomingStockTaskCard } from '../../components/IncomingStockTaskCard';

export function resolveTaskUserName(val: any): string {
  if (!val) return '';
  if (typeof val === 'string') return val;
  if (typeof val === 'object' && typeof val.name === 'string') return val.name;
  return '';
}

export function formatTaskDateTime(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

interface TaskChatUpdateBubbleProps {
  update: TaskUpdateEntry;
  enabledParserIds?: string[];
  onRecompose?: (update: TaskUpdateEntry) => void;
  onReply?: (update: TaskUpdateEntry) => void;
  onImageClick?: (url: string, caption?: string, images?: Array<{ url: string; caption?: string }>) => void;
  interactive?: boolean;
  liveItems?: TaskTicketItem[];
  onSetItemQty?: (itemId: string, qty: number, qtyText?: string) => void;
  onToggleItemDone?: (itemId: string) => void;
  onRepostUpdate?: (formattedText: string, items: ParsedTaskItem[], checkedBy: string) => void;
}

export const TaskChatUpdateBubble: React.FC<TaskChatUpdateBubbleProps> = ({
  update,
  enabledParserIds = [],
  onRecompose,
  onReply,
  onImageClick,
  interactive = false,
  liveItems,
  onSetItemQty,
  onToggleItemDone,
  onRepostUpdate,
}) => {
  const [lightbox, setLightbox] = useState<{ isOpen: boolean; url: string; caption?: string; images?: string[]; initialIndex: number }>({
    isOpen: false,
    url: '',
    initialIndex: 0,
  });
  const currentUser = getCurrentUser();
  const me = (currentUser?.userName || currentUser?.userEmail || '').trim().toLowerCase();
  const authorName = (update.author || 'Staff').trim();
  const isSelf = Boolean(me && authorName.toLowerCase() === me);
  const parsed = update.text ? parseTaskMessageWithRegistry(update.text, enabledParserIds) : null;
  const rawImages: string[] = [
    ...(update.images || []).map((im: any) => (typeof im === 'string' ? im : im?.url)).filter(Boolean),
    ...(((update as any).image_urls as string[]) || []).filter(Boolean),
  ];
  const photos = Array.from(new Set(rawImages)).map((u) => resolveMediaUrl(u));
  const rawText = (update.text || '').trim();
  const displayContent = photos.length > 0 && rawText === '[Photo]' ? '' : (update.text || '');
  const handleImageClick = (url: string, caption?: string, images?: Array<{ url: string; caption?: string }>) => {
    if (onImageClick) {
      onImageClick(url, caption, images);
      return;
    }
    const list = images && images.length > 0 ? images.map((i) => i.url) : photos;
    const idx = list.findIndex((u) => u === url);
    setLightbox({
      isOpen: true,
      url,
      caption: caption || authorName,
      images: list,
      initialIndex: idx >= 0 ? idx : 0,
    });
  };

  if (update.card?.kind === 'task_checklist_update') {
    const card = update.card;
    const changes = card.changes || [];
    const allDone = card.total_count > 0 && card.done_count === card.total_count;
    return (
      <div
        data-testid="task-operational-update-card"
        style={{
          alignSelf: isSelf ? 'flex-end' : 'flex-start',
          maxWidth: '92%',
          width: '100%',
        }}
      >
        <div
          className={`stock-msg-card ${allDone ? 'done' : ''}`}
          style={{
            padding: '8px 10px',
            ...(isSelf ? { backgroundColor: '#dcfce7', borderColor: '#86efac' } : {}),
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: changes.length > 0 ? 5 : 2 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: isSelf ? '#15803d' : '#0f766e', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {card.checked_by || authorName}
              <span style={{ fontWeight: 500, color: '#475569', marginLeft: 5 }}>
                {changes.length > 0 ? `updated ${changes.length} item${changes.length === 1 ? '' : 's'}` : 'posted status update'}
              </span>
            </div>
            <span className={`task-badge ${allDone ? 'state-emerald' : 'state-amber'}`} style={{ flexShrink: 0 }}>
              {card.done_count}/{card.total_count} Done
            </span>
          </div>

          {changes.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {changes.map((ch) => {
                const isShort = ch.is_completed && ch.expected_qty > 0 && ch.completed_qty !== ch.expected_qty;
                return (
                  <div
                    key={ch.id}
                    className={`stock-msg-item ${ch.is_completed ? 'done' : ''}`}
                    style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, padding: '3px 6px' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, minWidth: 0, flex: 1 }}>
                      <CheckCircle2
                        size={12}
                        style={{
                          flexShrink: 0,
                          color: ch.is_completed ? (isShort ? '#d97706' : '#15803d') : undefined,
                          opacity: ch.is_completed ? 1 : 0.35,
                        }}
                      />
                      <span style={{ fontSize: 11.5, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {ch.item_name}
                      </span>
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap', color: isShort ? '#b45309' : ch.is_completed ? '#15803d' : '#64748b' }}>
                      {Number(ch.completed_qty || 0).toLocaleString()} / {ch.expected_qty.toLocaleString()} {ch.unit}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 5, fontSize: 10.5, opacity: 0.78, flexWrap: 'wrap' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              {card.started_time && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                  <Clock size={10} /> {card.started_time}
                </span>
              )}
            </div>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <span style={{ color: '#15803d', fontWeight: 700 }}>✓ Saved</span>
              <span>{formatTaskDateTime(update.created_at)}</span>
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (parsed) {
    return (
      <div style={{ alignSelf: isSelf ? 'flex-end' : 'flex-start', maxWidth: '92%' }}>
        <IncomingStockTaskCard
          parsed={parsed.result}
          interactive={interactive}
          liveItems={liveItems}
          onSetItemQty={onSetItemQty}
          onToggleItemDone={onToggleItemDone}
          onRepostUpdate={onRepostUpdate}
          authorName={authorName}
          timestamp={formatTaskDateTime(update.created_at)}
          isSelf={isSelf}
          photos={photos}
          onImageClick={handleImageClick}
        />
        <ImageLightboxModal
          isOpen={lightbox.isOpen}
          src={lightbox.url}
          alt={lightbox.caption || 'Photo'}
          images={lightbox.images}
          initialIndex={lightbox.initialIndex}
          onClose={() => setLightbox((prev) => ({ ...prev, isOpen: false }))}
        />
      </div>
    );
  }

  return (
    <>
      <WhatsAppMessageBubble
        id={update.id}
        senderId={authorName}
        senderName={authorName}
        content={displayContent}
        timestamp={formatTaskDateTime(update.created_at)}
        createdAt={update.created_at}
        isSelf={isSelf}
        status="read"
        isGroup={true}
        mediaUrl={photos.length === 1 ? photos[0] : undefined}
        mediaType={photos.length === 1 ? 'image/jpeg' : undefined}
        photos={photos}
        onImageClick={handleImageClick}
        onReply={onReply ? () => onReply(update) : undefined}
        onRecompose={onRecompose ? () => onRecompose(update) : undefined}
      />
      <ImageLightboxModal
        isOpen={lightbox.isOpen}
        src={lightbox.url}
        alt={lightbox.caption || 'Photo'}
        images={lightbox.images}
        initialIndex={lightbox.initialIndex}
        onClose={() => setLightbox((prev) => ({ ...prev, isOpen: false }))}
      />
    </>
  );
};
