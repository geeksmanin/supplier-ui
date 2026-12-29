import React from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import { FormattingType, WhatsAppFormattingToolbarProps } from './WhatsAppFormattingToolbar.types';
import { styles } from './WhatsAppFormattingToolbar.styles';
import {
  detectActiveFormatting,
  htmlToWhatsAppMarkdown,
  readCleanClipboardTextWithStatus,
  writeCleanClipboardText
} from './WhatsAppFormattingToolbar.utils';
import { getToolbarItemDefinitions } from './WhatsAppFormattingToolbar.items';

export * from './WhatsAppFormattingToolbar.types';
export * from './WhatsAppFormattingToolbar.utils';
export * from './WhatsAppFormattingToolbar.styles';
export * from './WhatsAppFormattingToolbar.items';

export const WhatsAppFormattingToolbar: React.FC<WhatsAppFormattingToolbarProps> = ({
  isOpen,
  editorRef,
  onApplyFormat,
  showClipboardActions,
  onToggleExpand,
  isExpanded,
  style
}) => {
  const [activeFormats, setActiveFormats] = React.useState<Record<string, boolean>>({});
  const [hasSelection, setHasSelection] = React.useState<boolean>(false);
  const savedRangeRef = React.useRef<Range | null>(null);
  const lastTouchTimeRef = React.useRef<number>(0);

  const executeGuardedAction = React.useCallback(
    (action: () => void, isTouch: boolean) => {
      const now = Date.now();
      if (isTouch) {
        lastTouchTimeRef.current = now;
        action();
      } else {
        if (now - lastTouchTimeRef.current < 600) {
          return;
        }
        action();
      }
    },
    []
  );

  const restoreSavedSelection = React.useCallback(() => {
    if (!savedRangeRef.current || !editorRef?.current) return;
    try {
      editorRef.current.focus({ preventScroll: true });
      const sel = window.getSelection();
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(savedRangeRef.current);
      }
    } catch {}
  }, [editorRef]);

  const getSelectedMarkdownText = React.useCallback((): string => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return '';
    try {
      const frag = sel.getRangeAt(0).cloneContents();
      const md = htmlToWhatsAppMarkdown(frag);
      if (md) return md;
    } catch {}
    return sel.toString();
  }, []);

  const handleCopy = React.useCallback(() => {
    restoreSavedSelection();
    const text = getSelectedMarkdownText();
    if (text) {
      void writeCleanClipboardText(text);
    }
  }, [restoreSavedSelection, getSelectedMarkdownText]);

  const handleCut = React.useCallback(() => {
    restoreSavedSelection();
    const sel = window.getSelection();
    const text = getSelectedMarkdownText();
    if (text) {
      void writeCleanClipboardText(text);
      if (sel && sel.rangeCount > 0) {
        const range = sel.getRangeAt(0);
        range.deleteContents();
      }
      if (editorRef?.current) {
        editorRef.current.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }
  }, [editorRef, restoreSavedSelection, getSelectedMarkdownText]);

  const handlePaste = React.useCallback(async () => {
    restoreSavedSelection();
    try {
      const { text } = await readCleanClipboardTextWithStatus();
      const el = editorRef?.current;
      if (text && el) {
        el.focus({ preventScroll: true });
        const sel = window.getSelection();
        let range: Range | null = null;
        if (sel && sel.rangeCount > 0 && el.contains(sel.anchorNode)) {
          range = sel.getRangeAt(0);
        } else {
          range = document.createRange();
          range.selectNodeContents(el);
          range.collapse(false);
          sel?.removeAllRanges();
          sel?.addRange(range);
        }
        if (range) {
          range.deleteContents();
          const textNode = document.createTextNode(text);
          range.insertNode(textNode);
          range.setStartAfter(textNode);
          range.collapse(true);
          sel?.removeAllRanges();
          sel?.addRange(range);
        }
        el.dispatchEvent(new Event('input', { bubbles: true }));
      }
    } catch {}
  }, [editorRef, restoreSavedSelection]);

  const handleSelectAll = React.useCallback(() => {
    if (editorRef?.current) {
      const range = document.createRange();
      range.selectNodeContents(editorRef.current);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
      savedRangeRef.current = range.cloneRange();
      setHasSelection(true);
    }
  }, [editorRef]);

  const checkActiveFormats = React.useCallback(() => {
    const { activeFormats: detectedFormats, hasSelection: hasSel, selectedRange } = detectActiveFormatting(editorRef?.current || null);
    setActiveFormats(detectedFormats);
    setHasSelection(hasSel);
    if (selectedRange) {
      savedRangeRef.current = selectedRange;
    }
  }, [editorRef]);

  const handleFormatClick = React.useCallback(
    (formatId: FormattingType, isTouch: boolean) => {
      executeGuardedAction(() => {
        restoreSavedSelection();
        onApplyFormat(formatId);
        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0 && editorRef?.current?.contains(sel.anchorNode)) {
          try {
            savedRangeRef.current = sel.getRangeAt(0).cloneRange();
          } catch {}
        }
        checkActiveFormats();
      }, isTouch);
    },
    [executeGuardedAction, restoreSavedSelection, onApplyFormat, editorRef, checkActiveFormats]
  );

  React.useEffect(() => {
    if (!isOpen) return;
    checkActiveFormats();
    const handleSelChange = () => checkActiveFormats();
    document.addEventListener('selectionchange', handleSelChange);
    return () => {
      document.removeEventListener('selectionchange', handleSelChange);
    };
  }, [isOpen, checkActiveFormats]);

  const items = React.useMemo(() => getToolbarItemDefinitions(styles), []);

  const showTopRow = Boolean(showClipboardActions || hasSelection || onToggleExpand);

  if (!isOpen) return null;

  return (
    <>
      <style>{`
        @keyframes waPillPop {
          0% {
            opacity: 0;
            transform: scale(0.92) translateY(6px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        .wa-formatting-toolbar button {
          background: transparent !important;
          background-color: transparent !important;
          border: none !important;
          outline: none !important;
          box-shadow: none !important;
          color: #E9EDEF !important;
        }
        .wa-formatting-toolbar button:hover {
          background-color: #2a3942 !important;
          color: #ffffff !important;
        }
        .wa-formatting-toolbar button:focus,
        .wa-formatting-toolbar button:focus-visible {
          background: transparent !important;
          background-color: transparent !important;
          outline: none !important;
          box-shadow: none !important;
        }
        .wa-formatting-toolbar button.wa-item-active,
        .wa-formatting-toolbar button[data-active="true"] {
          background: #00a884 !important;
          background-color: #00a884 !important;
          color: #ffffff !important;
        }
        .wa-formatting-toolbar button.wa-item-active:hover,
        .wa-formatting-toolbar button[data-active="true"]:hover {
          background: #008f6f !important;
          background-color: #008f6f !important;
          color: #ffffff !important;
        }
        .wa-formatting-toolbar button.wa-item-active:focus,
        .wa-formatting-toolbar button[data-active="true"]:focus,
        .wa-formatting-toolbar button.wa-item-active:focus-visible,
        .wa-formatting-toolbar button[data-active="true"]:focus-visible {
          background: #00a884 !important;
          background-color: #00a884 !important;
          color: #ffffff !important;
          outline: none !important;
          box-shadow: none !important;
        }
        .wa-formatting-toolbar button:active {
          transform: scale(0.92) !important;
        }
        .wa-formatting-toolbar button:disabled {
          opacity: 0.38 !important;
          cursor: default !important;
          pointer-events: none !important;
        }
      `}</style>
      <div
        style={{ ...(showTopRow ? styles.stackedContainer : styles.pillContainer), ...style }}
        className="wa-formatting-toolbar"
        data-testid="wa-formatting-toolbar"
        role="toolbar"
        aria-label="Text Formatting"
      >
        {/* Row 1: Clipboard Actions & Expand Feature */}
        {showTopRow && (
          <div style={styles.topRow}>
            {(showClipboardActions || hasSelection) && (
              <>
                <button
                  type="button"
                  disabled={!hasSelection}
                  style={styles.clipActionBtn}
                  className="wa-clip-btn"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    if (hasSelection) executeGuardedAction(handleCut, false);
                  }}
                  onTouchStart={(e) => {
                    e.preventDefault();
                    if (hasSelection) executeGuardedAction(handleCut, true);
                  }}
                  title="Cut selection"
                >
                  Cut
                </button>
                <button
                  type="button"
                  disabled={!hasSelection}
                  style={styles.clipActionBtn}
                  className="wa-clip-btn"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    if (hasSelection) executeGuardedAction(handleCopy, false);
                  }}
                  onTouchStart={(e) => {
                    e.preventDefault();
                    if (hasSelection) executeGuardedAction(handleCopy, true);
                  }}
                  title="Copy selection"
                >
                  Copy
                </button>
              </>
            )}
            <button
              type="button"
              style={styles.clipActionBtn}
              className="wa-clip-btn"
              onMouseDown={(e) => {
                e.preventDefault();
              }}
              onClick={(e) => {
                e.preventDefault();
                executeGuardedAction(handlePaste, false);
              }}
              onTouchStart={(e) => {
                e.preventDefault();
              }}
              onTouchEnd={(e) => {
                e.preventDefault();
                executeGuardedAction(handlePaste, true);
              }}
              title="Paste clipboard text"
            >
              Paste
            </button>
            <button
              type="button"
              style={styles.clipActionBtn}
              className="wa-clip-btn"
              onMouseDown={(e) => {
                e.preventDefault();
                executeGuardedAction(handleSelectAll, false);
              }}
              onTouchStart={(e) => {
                e.preventDefault();
                executeGuardedAction(handleSelectAll, true);
              }}
              title="Select all text"
            >
              Select All
            </button>
            {onToggleExpand && (
              <button
                type="button"
                style={{
                  ...styles.clipActionBtn,
                  marginLeft: 'auto',
                  color: isExpanded ? '#00a884' : '#E9EDEF'
                }}
                className="wa-clip-btn"
                onMouseDown={(e) => {
                  e.preventDefault();
                  executeGuardedAction(onToggleExpand, false);
                }}
                onTouchStart={(e) => {
                  e.preventDefault();
                  executeGuardedAction(onToggleExpand, true);
                }}
                title={isExpanded ? 'Collapse composer' : 'Expand full height'}
              >
                {isExpanded ? <Minimize2 size={13} style={{ marginRight: '3px' }} /> : <Maximize2 size={13} style={{ marginRight: '3px' }} />}
                <span>{isExpanded ? 'Collapse' : 'Expand'}</span>
              </button>
            )}
          </div>
        )}

        {/* Row 2: Formatting Buttons */}
        <div style={showTopRow ? styles.bottomRow : { display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
          {items.map((item) => {
            const isActive = !!activeFormats[item.id];
            return (
              <button
                key={item.id}
                type="button"
                className={`wa-format-btn ${isActive ? 'wa-item-active' : ''}`}
                data-active={isActive ? 'true' : 'false'}
                style={{
                  ...styles.itemBtn,
                  ...(isActive ? styles.itemBtnActive : {})
                }}
                title={item.tooltip}
                aria-label={item.tooltip}
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleFormatClick(item.id, false);
                }}
                onTouchStart={(e) => {
                  e.preventDefault();
                  handleFormatClick(item.id, true);
                }}
              >
                {item.icon}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
};
