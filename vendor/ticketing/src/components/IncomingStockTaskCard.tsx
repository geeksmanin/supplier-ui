import React, { useState } from 'react';
import { CheckCircle2, MapPin, PackageCheck, ArrowRightCircle, Send, Clock, ChevronDown, ChevronUp, Edit3, X } from 'lucide-react';
import { getCurrentUser, resolveMediaUrl } from '@geeksman/core-ui';
import { ParsedIncomingStockTask, ParsedTaskItem } from '../utils/incomingStockParser';
import '../agents/staff/TaskAgent.css';

interface IncomingStockTaskCardProps {
  parsed: ParsedIncomingStockTask;
  onConvertToTask?: (parsed: ParsedIncomingStockTask) => void;
  interactive?: boolean;
  liveItems?: ParsedTaskItem[];
  onSetItemQty?: (itemId: string, qty: number, qtyText?: string) => void;
  onToggleItemDone?: (itemId: string) => void;
  onRepostUpdate?: (formattedText: string, items: ParsedTaskItem[], checkedBy: string, startedTime: string) => void;
  onCommitUpdate?: (items: ParsedTaskItem[], checkedBy: string, startedTime: string) => Promise<void> | void;
  saving?: boolean;
  authorName?: string;
  timestamp?: string;
  isSelf?: boolean;
  photos?: string[];
  onImageClick?: (url: string, caption?: string, images?: Array<{ url: string; caption?: string }>) => void;
  defaultExpanded?: boolean;
}

export function formatParsedStockUpdateMessage(
  parsed: ParsedIncomingStockTask,
  items: ParsedTaskItem[],
  qtyTexts: Record<string, string>,
  checkedBy: string,
  startedTime?: string
): string {
  const headerLines = [
    `*Physical / Received Stocks ${parsed.ref_no || ''}*`,
    parsed.date_str ? `DATE:- ${parsed.date_str}` : '',
    `Rec At : *${parsed.rec_at || 'MAIN GODOWN'}*`,
  ].filter(Boolean);

  const locs = parsed.locations.length > 0
    ? parsed.locations
    : Array.from(new Set(items.map((i) => i.location || 'MAIN GODOWN')));

  const bodyLines: string[] = [];
  let seq = 1;
  for (const loc of locs) {
    const locItems = items.filter((i) => (i.location || 'MAIN GODOWN') === loc);
    if (locItems.length === 0) continue;
    bodyLines.push(`*===${loc}===(${locItems.length} Items)*`);
    for (const item of locItems) {
      const qtyLabel = (qtyTexts[item.id] ?? (item.completed_qty ? String(item.completed_qty) : '')).trim();
      const namePart = `${item.item_name}${item.item_code ? `/${item.item_code}` : ''}`;
      const formattedName = item.is_completed ? `~*${namePart}*~` : `*${namePart}*`;
      const extraParts = [
        item.batch_spec ? `(${item.batch_spec})` : '',
        item.repack_instruction || '',
      ].filter(Boolean).join(' ');
      bodyLines.push(
        `*(${seq++})* ${formattedName}${extraParts ? ` ${extraParts}` : ''} *(Expected : ${item.expected_qty} ${item.unit})*${qtyLabel ? ` : ${qtyLabel}` : ''}`
      );
    }
  }

  const effectiveStarted = (startedTime ?? parsed.started_time ?? '').trim();
  const footerLines = [
    parsed.box_tray_note ? parsed.box_tray_note : '',
    `*(TotalNoProducts : ${items.length})*`,
    effectiveStarted ? `*Physical Check Started Time : ${effectiveStarted}*` : '',
    `*(Checked By)* :.. ${checkedBy.trim() || 'Staff'}`,
  ].filter(Boolean);

  return [...headerLines, ...bodyLines, ...footerLines].join('\n');
}

export const IncomingStockTaskCard: React.FC<IncomingStockTaskCardProps> = ({
  parsed,
  onConvertToTask,
  interactive = false,
  liveItems,
  onSetItemQty,
  onToggleItemDone,
  onRepostUpdate,
  onCommitUpdate,
  saving = false,
  authorName,
  timestamp,
  isSelf = false,
  photos = [],
  onImageClick,
  defaultExpanded = false,
}) => {
  const currentUser = getCurrentUser();
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [isEditing, setIsEditing] = useState(false);
  const [draftItems, setDraftItems] = useState<ParsedTaskItem[]>([]);
  const [qtyDrafts, setQtyDrafts] = useState<Record<string, string>>({});
  const [checkedByName, setCheckedByName] = useState<string>(
    parsed.checked_by || currentUser?.userName || ''
  );
  const [startedTime, setStartedTime] = useState<string>(parsed.started_time || '');

  const baseItems = interactive && liveItems && liveItems.length > 0 ? liveItems : parsed.items;
  const itemsSource = isEditing ? draftItems : baseItems;
  const doneCount = itemsSource.filter((i) => i.is_completed).length;
  const totalCount = itemsSource.length;
  const allDone = totalCount > 0 && doneCount === totalCount;

  const useDraftFlow = Boolean(interactive && onCommitUpdate);

  const handleStartEdit = () => {
    setDraftItems(baseItems.map((it) => ({ ...it })));
    setQtyDrafts({});
    setCheckedByName(parsed.checked_by || currentUser?.userName || '');
    setStartedTime(parsed.started_time || '');
    setExpanded(true);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setDraftItems([]);
    setQtyDrafts({});
  };

  const handleDraftSetQty = (itemId: string, qty: number, qtyText?: string) => {
    const safeQty = Math.max(0, qty);
    if (useDraftFlow) {
      setDraftItems((prev) =>
        prev.map((it) =>
          it.id === itemId
            ? { ...it, completed_qty: safeQty, is_completed: safeQty > 0 }
            : it
        )
      );
      return;
    }
    onSetItemQty?.(itemId, safeQty, qtyText);
  };

  const handleDraftToggleDone = (itemId: string) => {
    if (useDraftFlow) {
      setDraftItems((prev) =>
        prev.map((it) => {
          if (it.id !== itemId) return it;
          const nextDone = !it.is_completed;
          return {
            ...it,
            is_completed: nextDone,
            completed_qty: nextDone ? (it.completed_qty > 0 ? it.completed_qty : it.expected_qty) : 0,
          };
        })
      );
      return;
    }
    onToggleItemDone?.(itemId);
  };

  const locList = parsed.locations.length > 0
    ? parsed.locations
    : Array.from(new Set(itemsSource.map((i) => i.location || 'MAIN GODOWN')));

  const groupedByLoc = locList.map((loc) => ({
    location: loc,
    items: itemsSource.filter((i) => (i.location || 'MAIN GODOWN') === loc),
  })).filter((g) => g.items.length > 0);

  return (
    <div
      className={`stock-msg-card ${allDone ? 'done' : ''}`}
      style={isSelf ? { backgroundColor: '#dcfce7', borderColor: '#86efac' } : undefined}
    >
      {authorName && (
        <div style={{ fontSize: 12, fontWeight: 700, color: isSelf ? '#15803d' : '#0f766e', marginBottom: 4 }}>
          {authorName}
        </div>
      )}

      {photos.length > 0 && (
        <div className="task-photo-strip" style={{ marginBottom: 8 }}>
          {photos.map((url, idx) => (
            <img
              key={url || idx}
              src={resolveMediaUrl(url)}
              alt={parsed.ref_no || 'Task photo'}
              className="task-photo-thumb"
              style={{ cursor: 'pointer' }}
              onClick={() => onImageClick?.(url, parsed.ref_no, photos.map((p) => ({ url: resolveMediaUrl(p), caption: parsed.ref_no })))}
            />
          ))}
        </div>
      )}

      <div
        data-testid="stock-card-toggle"
        role="button"
        tabIndex={0}
        className="stock-card-toggle"
        style={{ marginBottom: expanded ? 8 : 0 }}
        onClick={() => setExpanded((v) => !v)}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setExpanded((v) => !v); } }}
      >
        <div style={{ minWidth: 0, flex: 1 }}>
          <div className="stock-card-toggle-title">📦 {parsed.ref_no || 'Stock Checklist'} {parsed.rec_at ? `• ${parsed.rec_at}` : ''}</div>
          <div className="stock-card-toggle-sub">{locList.join(', ')} • {totalCount} item{totalCount === 1 ? '' : 's'}{parsed.date_str ? ` • ${parsed.date_str}` : ''}</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
          <span className={`task-badge ${allDone ? 'state-emerald' : 'state-amber'}`}>{doneCount}/{totalCount} Done</span>
          <span style={{ color: '#008069', display: 'inline-flex', alignItems: 'center' }} title={expanded ? 'Collapse' : 'Expand items'}>{expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</span>
        </div>
      </div>

      {!expanded && timestamp && (
        <div className="stock-card-collapsed-footer">
          <span style={{ color: '#008069', fontWeight: 600 }}>Tap to view &amp; update items</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <span style={{ color: '#15803d', fontWeight: 700 }}>✓ Saved</span>
            <span>{timestamp}</span>
          </span>
        </div>
      )}

      {expanded && (
        <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {groupedByLoc.map((group) => (
          <div key={group.location} className="stock-msg-loc-box">
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 700, marginBottom: 4 }}>
              <MapPin size={12} />
              <span>{group.location}</span>{' '}
              <span style={{ opacity: 0.7, fontWeight: 600 }}>({group.items.length})</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {group.items.map((item) => {
                const showEditControls = interactive && (!useDraftFlow || isEditing);
                const metaParts = [
                  item.item_code ? `#${item.item_code}` : '',
                  item.batch_spec || '',
                ].filter(Boolean);
                const isShort = item.is_completed && item.expected_qty > 0 && item.completed_qty !== item.expected_qty;
                return (
                <div key={item.id} className={`stock-msg-item ${item.is_completed ? 'done' : ''}`} style={{ flexDirection: 'column', alignItems: 'stretch', gap: 3, padding: showEditControls ? '5px 7px' : '4px 7px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6 }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 5, minWidth: 0, flex: 1 }}>
                      <CheckCircle2
                        size={14}
                        style={{
                          flexShrink: 0,
                          marginTop: 2,
                          color: item.is_completed ? (isShort ? '#d97706' : '#15803d') : undefined,
                          opacity: item.is_completed ? 1 : 0.35,
                        }}
                      />
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ fontSize: 12, fontWeight: 600, lineHeight: 1.25, textDecoration: item.is_completed ? 'line-through' : 'none' }}>
                          {item.item_name}
                        </div>
                        {metaParts.length > 0 && (
                          <div style={{ fontSize: 10.5, opacity: 0.72, lineHeight: 1.2, marginTop: 1 }}>
                            {metaParts.join(' · ')}
                          </div>
                        )}
                        {item.repack_instruction && (
                          <div style={{ fontSize: 10.5, fontWeight: 600, color: '#b45309', lineHeight: 1.2, marginTop: 1 }}>
                            {item.repack_instruction}
                          </div>
                        )}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap', color: isShort ? '#b45309' : item.is_completed ? '#15803d' : undefined }}>
                        {item.is_completed
                          ? `${Number(item.completed_qty || 0).toLocaleString()} / ${item.expected_qty.toLocaleString()} ${item.unit}`
                          : `${item.expected_qty.toLocaleString()} ${item.unit}`}
                      </div>
                      {!showEditControls && (item as any).checked_by_name && (
                        <div style={{ fontSize: 9.5, opacity: 0.72 }}>by {(item as any).checked_by_name}</div>
                      )}
                    </div>
                  </div>

                  {showEditControls && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, paddingTop: 2 }}>
                      <button
                        type="button"
                        onClick={() => {
                          setQtyDrafts((prev) => {
                            const next = { ...prev };
                            delete next[item.id];
                            return next;
                          });
                          handleDraftSetQty(item.id, item.expected_qty, String(item.expected_qty));
                        }}
                        className="task-agent-secondary-btn"
                        style={{ padding: '3px 6px', fontSize: 10.5, flexShrink: 0 }}
                      >
                        Full ({item.expected_qty.toLocaleString()})
                      </button>
                      <div className="task-qty-stepper" style={{ padding: '0 6px', flex: 1, minWidth: 68 }}>
                        <input
                          type="text"
                          value={
                            qtyDrafts[item.id] !== undefined
                              ? qtyDrafts[item.id]
                              : item.completed_qty
                                ? String(item.completed_qty)
                                : ''
                          }
                          placeholder="Qty / note"
                          onChange={(e) => {
                            const raw = e.target.value;
                            setQtyDrafts((prev) => ({ ...prev, [item.id]: raw }));
                            const trimmed = raw.trim();
                            if (trimmed === '' || /^\d+(\.\d+)?$/.test(trimmed)) {
                              handleDraftSetQty(item.id, trimmed === '' ? 0 : Number(trimmed), raw);
                            }
                          }}
                          onBlur={() => {
                            const raw = (qtyDrafts[item.id] ?? '').trim();
                            if (raw && !/^\d+(\.\d+)?$/.test(raw)) {
                              const m = raw.match(/\d+(\.\d+)?/);
                              if (m) handleDraftSetQty(item.id, Number(m[0]), raw);
                            }
                          }}
                          className="stock-card-qty-input"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDraftToggleDone(item.id)}
                        className={item.is_completed ? 'task-agent-primary-btn' : 'task-agent-secondary-btn'}
                        style={{ padding: '3px 7px', fontSize: 10.5, flexShrink: 0 }}
                      >
                        <CheckCircle2 size={12} /> {item.is_completed ? 'Done' : 'Mark Done'}
                      </button>
                    </div>
                  )}
                </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {(parsed.box_tray_note || ((!interactive || (useDraftFlow && !isEditing)) && (parsed.started_time || parsed.checked_by))) && (
        <div style={{ marginTop: 8, fontSize: 11, opacity: 0.8, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {parsed.box_tray_note && <div>{parsed.box_tray_note}</div>}
          {(!interactive || (useDraftFlow && !isEditing)) && parsed.started_time && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Clock size={11} /> Started: {parsed.started_time}
            </div>
          )}
        </div>
      )}

      {useDraftFlow && !isEditing ? (
        <div className="stock-card-view-footer">
          <div style={{ fontSize: 11, opacity: 0.8 }}>
            {parsed.checked_by ? (
              <span className="task-badge state-blue" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <PackageCheck size={11} /> Checked by {parsed.checked_by}
              </span>
            ) : (
              <span>Tap Edit &amp; Update to check items</span>
            )}
          </div>
          <button
            type="button"
            data-testid="task-card-edit-btn"
            onClick={handleStartEdit}
            className="task-agent-primary-btn"
            style={{ padding: '5px 11px', fontSize: 11.5 }}
          >
            <Edit3 size={12} /> Edit &amp; Update
          </button>
        </div>
      ) : interactive && (onCommitUpdate || onRepostUpdate) ? (
        <div className="stock-card-edit-bar">
          <input
            type="text"
            value={startedTime}
            onChange={(e) => setStartedTime(e.target.value)}
            placeholder="Physical Check Started Time"
            aria-label="Physical Check Started Time"
            className="task-input-compact"
            style={{ flex: 1, minWidth: 145, padding: '5px 8px', fontSize: 12 }}
          />
          <input
            type="text"
            value={checkedByName}
            onChange={(e) => setCheckedByName(e.target.value)}
            placeholder="Your Name (Checked By)"
            aria-label="Checked By Name"
            className="task-input-compact"
            style={{ flex: 1, minWidth: 125, padding: '5px 8px', fontSize: 12 }}
          />
          {useDraftFlow && (
            <button type="button" onClick={handleCancelEdit} disabled={saving} className="task-agent-secondary-btn" style={{ padding: '5px 10px', fontSize: 11.5 }}>
              <X size={12} /> Cancel
            </button>
          )}
          <button
            type="button"
            data-testid="task-repost-update-btn"
            disabled={saving}
            onClick={async () => {
              if (onCommitUpdate) {
                await onCommitUpdate(itemsSource, checkedByName, startedTime);
                setIsEditing(false);
                setDraftItems([]);
                setQtyDrafts({});
                return;
              }
              const formatted = formatParsedStockUpdateMessage(parsed, itemsSource, qtyDrafts, checkedByName, startedTime);
              onRepostUpdate?.(formatted, itemsSource, checkedByName, startedTime);
            }}
            className="task-agent-primary-btn"
            style={{ padding: '5px 11px', fontSize: 11.5 }}
          >
            <Send size={12} /> {saving ? 'Updating...' : 'Post Update'}
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, gap: 8, flexWrap: 'wrap' }}>
          <div>
            {parsed.checked_by && (
              <span className="task-badge state-blue" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <PackageCheck size={12} /> Checked by {parsed.checked_by}
              </span>
            )}
          </div>
          {onConvertToTask && (
            <button type="button" onClick={() => onConvertToTask(parsed)} className="task-agent-primary-btn">
              <ArrowRightCircle size={14} />
              Track as Task
            </button>
          )}
        </div>
      )}

      {timestamp && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 6, marginTop: 6, fontSize: 10.5, opacity: 0.72 }}>
          <span style={{ color: '#15803d', fontWeight: 700 }}>✓ Saved</span>
          <span>{timestamp}</span>
        </div>
      )}
        </>
      )}
    </div>
  );
};
