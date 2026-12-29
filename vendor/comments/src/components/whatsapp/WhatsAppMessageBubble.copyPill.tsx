import React from 'react';
import { Copy, Check } from 'lucide-react';
import { writeCleanClipboardText } from './WhatsAppFormattingToolbar.utils';

export interface SelectionCopyPosition {
  x: number;
  y: number;
  text: string;
}

/**
 * Returns the active non-collapsed selection text if it belongs to `containerEl`.
 */
export function getActiveSelectionInside(containerEl: HTMLElement | null): {
  selection: Selection;
  text: string;
} | null {
  if (typeof window === 'undefined' || !containerEl) return null;
  const sel = window.getSelection();
  if (!sel || sel.isCollapsed || sel.rangeCount === 0) return null;
  const text = sel.toString();
  if (!text.trim()) return null;
  const anchorInside = sel.anchorNode ? containerEl.contains(sel.anchorNode) : false;
  const focusInside = sel.focusNode ? containerEl.contains(sel.focusNode) : false;
  if (!anchorInside && !focusInside) return null;
  return { selection: sel, text };
}

/**
 * Computes coordinates for the floating Copy pill relative to `bubbleEl`.
 */
export function getSelectionCopyPosition(
  bubbleEl: HTMLElement | null,
  contentEl: HTMLElement | null
): SelectionCopyPosition | null {
  const active = getActiveSelectionInside(contentEl);
  if (!active || !bubbleEl) return null;
  try {
    const range = active.selection.getRangeAt(0);
    const selRect = range.getBoundingClientRect();
    const bubbleRect = bubbleEl.getBoundingClientRect();
    if (!selRect || (selRect.width === 0 && selRect.height === 0)) return null;
    const rawLeft = selRect.left - bubbleRect.left + selRect.width / 2 - 36;
    const maxLeft = Math.max(8, bubbleRect.width - 84);
    const x = Math.max(8, Math.min(maxLeft, rawLeft));
    const y = Math.max(-38, selRect.top - bubbleRect.top - 40);
    return { x, y, text: active.text };
  } catch {
    return null;
  }
}

/**
 * Programmatically selects the word at (clientX, clientY) when Android WebView
 * does not auto-select on double-tap inside a non-editable container.
 */
export function selectWordAtPoint(
  contentEl: HTMLElement | null,
  clientX: number,
  clientY: number
): boolean {
  if (typeof document === 'undefined' || typeof window === 'undefined' || !contentEl) {
    return false;
  }
  const sel = window.getSelection();
  if (!sel) return false;
  if (!sel.isCollapsed && sel.toString().trim().length > 0) {
    return true;
  }

  let caretRange: Range | null = null;
  const docAny = document as Document & {
    caretRangeFromPoint?: (x: number, y: number) => Range | null;
    caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null;
  };
  if (typeof docAny.caretRangeFromPoint === 'function') {
    caretRange = docAny.caretRangeFromPoint(clientX, clientY);
  } else if (typeof docAny.caretPositionFromPoint === 'function') {
    const pos = docAny.caretPositionFromPoint(clientX, clientY);
    if (pos) {
      caretRange = document.createRange();
      caretRange.setStart(pos.offsetNode, pos.offset);
      caretRange.collapse(true);
    }
  }
  if (!caretRange || !contentEl.contains(caretRange.startContainer)) {
    return false;
  }

  sel.removeAllRanges();
  sel.addRange(caretRange);
  const selAny = sel as Selection & {
    modify?: (alter: string, direction: string, granularity: string) => void;
  };
  if (typeof selAny.modify === 'function') {
    try {
      selAny.modify('move', 'backward', 'word');
      selAny.modify('extend', 'forward', 'word');
    } catch {
      // Fallback below if Selection.modify is unsupported
    }
  }

  if (sel.isCollapsed && caretRange.startContainer.nodeType === Node.TEXT_NODE) {
    const text = caretRange.startContainer.textContent || '';
    const offset = caretRange.startOffset;
    let start = offset;
    let end = offset;
    while (start > 0 && /\S/.test(text[start - 1])) start--;
    while (end < text.length && /\S/.test(text[end])) end++;
    if (end > start) {
      const wordRange = document.createRange();
      wordRange.setStart(caretRange.startContainer, start);
      wordRange.setEnd(caretRange.startContainer, end);
      sel.removeAllRanges();
      sel.addRange(wordRange);
    }
  }

  return !sel.isCollapsed && sel.toString().trim().length > 0;
}

/**
 * Handles click/tap on a highlighted `.wa-copyable-number` element.
 * Returns the copied value if handled, or null otherwise.
 */
export function tryCopyHighlightedNumberFromEvent(
  e: React.MouseEvent | React.KeyboardEvent
): string | null {
  if (typeof window !== 'undefined') {
    const sel = window.getSelection();
    if (sel && !sel.isCollapsed && sel.toString().trim().length > 0) {
      return null;
    }
  }
  const target = e.target as HTMLElement | null;
  const numEl = target?.closest?.('.wa-copyable-number') as HTMLElement | null;
  if (!numEl) return null;

  e.stopPropagation();
  const value = (numEl.getAttribute('data-copy-value') || numEl.textContent || '').trim();
  if (!value) return null;

  void writeCleanClipboardText(value);
  if (typeof navigator !== 'undefined' && navigator.vibrate) {
    try {
      navigator.vibrate(15);
    } catch {}
  }
  return value;
}

interface FloatingCopyPillProps {
  pos: SelectionCopyPosition;
  onCopy: (text: string) => void;
}

/**
 * In-app floating Copy pill shown above active mobile text selection.
 * Uses preventDefault on touchstart/mousedown so tapping Copy preserves the
 * selection until writeCleanClipboardText executes.
 */
export const FloatingCopyPill: React.FC<FloatingCopyPillProps> = ({ pos, onCopy }) => {
  const lastTouchCopyRef = React.useRef<number>(0);

  const triggerCopy = () => {
    void writeCleanClipboardText(pos.text);
    if (typeof window !== 'undefined') {
      window.getSelection()?.removeAllRanges();
    }
    onCopy(pos.text);
  };

  return (
    <button
      type="button"
      tabIndex={-1}
      className="wa-floating-copy-pill"
      style={{
        position: 'absolute',
        left: `${pos.x}px`,
        top: `${pos.y}px`,
        backgroundColor: '#1f2c34',
        color: '#ffffff',
        border: '1px solid rgba(255, 255, 255, 0.18)',
        borderRadius: '16px',
        padding: '6px 12px',
        minHeight: '32px',
        fontSize: '12px',
        fontWeight: 600,
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.32)',
        zIndex: 100,
        cursor: 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '5px',
        touchAction: 'manipulation',
        WebkitUserSelect: 'none',
        userSelect: 'none',
        WebkitTapHighlightColor: 'transparent',
      }}
      onMouseDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onTouchStart={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onTouchEnd={(e) => {
        e.preventDefault();
        e.stopPropagation();
        lastTouchCopyRef.current = Date.now();
        triggerCopy();
      }}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (Date.now() - lastTouchCopyRef.current < 600) return;
        triggerCopy();
      }}
    >
      <Copy size={13} />
      <span>Copy</span>
    </button>
  );
};

interface CopiedNumberToastProps {
  copiedValue: string;
}

/**
 * Brief inline feedback pill shown when a highlighted partial number is copied.
 */
export const CopiedNumberToast: React.FC<CopiedNumberToastProps> = ({ copiedValue }) => (
  <div
    className="wa-copied-number-toast"
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px',
      marginTop: '4px',
      padding: '2px 8px',
      borderRadius: '10px',
      backgroundColor: 'rgba(0, 168, 132, 0.14)',
      color: '#006b54',
      fontSize: '0.72rem',
      fontWeight: 600,
      userSelect: 'none',
    }}
  >
    <Check size={12} />
    <span>Copied {copiedValue}</span>
  </div>
);
