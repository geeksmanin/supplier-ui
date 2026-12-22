import React, {
  useRef,
  useState,
  useEffect,
  useCallback,
  forwardRef,
  useImperativeHandle
} from 'react';
import {
  autoFormatMarkdownOnInput,
  cleanClipboardPasteText,
  htmlToWhatsAppMarkdown,
  readCleanClipboardTextWithStatus,
  whatsAppMarkdownToHtml
} from './WhatsAppFormattingToolbar';
import { WhatsAppRichInputProps } from './WhatsAppRichInput.types';
import { focusEditorAndPlaceCaretAtEnd } from '../../utils/editorFocusUtils';
import { containerStyle, placeholderStyle, defaultEditorStyle, expandedEditorStyle } from './WhatsAppRichInput.styles';
import { handleRichInputKeyDown } from './WhatsAppRichInput.shortcuts';
import { useRichInputLongPress } from './WhatsAppRichInput.longpress';
import { FloatingPastePill } from './WhatsAppRichInput.pill';

export * from './WhatsAppRichInput.types';
export * from './WhatsAppRichInput.styles';

export const WhatsAppRichInput = forwardRef<HTMLDivElement, WhatsAppRichInputProps>(
  (
    {
      value,
      onChange,
      placeholder = 'Type a message',
      onEnterSend,
      onPaste,
      onSelectionChange,
      style,
      className,
      autoFocus,
      isExpanded,
      showFloatingPaste = true
    },
    ref
  ) => {
    const editorRef = useRef<HTMLDivElement | null>(null);
    const containerRef = useRef<HTMLDivElement | null>(null);
    const isComposingRef = useRef(false);
    const lastEmittedValueRef = useRef<string>('');
    const blurTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const hintTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const savedCaretRangeRef = useRef<Range | null>(null);
    const pasteInFlightRef = useRef<boolean>(false);
    const [pasteHint, setPasteHint] = useState<string | null>(null);

    // Forward the inner editor DOM element to the parent ref
    useImperativeHandle(ref, () => editorRef.current as HTMLDivElement, []);

    const {
      floatingPastePos,
      setFloatingPastePos,
      handleTouchStart,
      handleTouchMove,
      handleTouchEnd,
      handleMouseDown,
      handleMouseMove,
      handleMouseUp,
      handleClick,
      handleContextMenu
    } = useRichInputLongPress(containerRef, editorRef);

    // Helper to check selection range and remember latest caret inside editor for touch paste
    const checkSelection = useCallback(() => {
      const sel = window.getSelection();
      const el = editorRef.current;
      if (el && sel && sel.rangeCount > 0 && el.contains(sel.anchorNode)) {
        try {
          savedCaretRangeRef.current = sel.getRangeAt(0).cloneRange();
        } catch {}
      }
      if (!sel || sel.rangeCount === 0 || sel.isCollapsed) {
        onSelectionChange?.(false);
        return;
      }
      setFloatingPastePos(null);
      if (el && el.contains(sel.anchorNode)) {
        const text = sel.toString();
        onSelectionChange?.(text.length > 0);
      } else {
        onSelectionChange?.(false);
      }
    }, [onSelectionChange, setFloatingPastePos]);

    const handleFloatingPaste = useCallback(async () => {
      if (pasteInFlightRef.current) return;
      pasteInFlightRef.current = true;
      if (blurTimerRef.current) {
        clearTimeout(blurTimerRef.current);
        blurTimerRef.current = null;
      }
      try {
        const { text, denied } = await readCleanClipboardTextWithStatus();
        const el = editorRef.current;
        if (text && el) {
          setPasteHint(null);
          setFloatingPastePos(null);
          el.focus({ preventScroll: true });
          const sel = window.getSelection();
          let range: Range | null = null;
          if (sel && sel.rangeCount > 0 && el.contains(sel.anchorNode)) {
            range = sel.getRangeAt(0);
          } else if (savedCaretRangeRef.current && el.contains(savedCaretRangeRef.current.startContainer)) {
            range = savedCaretRangeRef.current.cloneRange();
          } else {
            range = document.createRange();
            range.selectNodeContents(el);
            range.collapse(false);
          }
          if (range) {
            range.deleteContents();
            const textNode = document.createTextNode(text);
            range.insertNode(textNode);
            range.setStartAfter(textNode);
            range.collapse(true);
            sel?.removeAllRanges();
            sel?.addRange(range);
            savedCaretRangeRef.current = range.cloneRange();
          }
          const md = htmlToWhatsAppMarkdown(el);
          lastEmittedValueRef.current = md;
          onChange(md);
        } else if (denied) {
          setPasteHint('Allow clipboard or Copy msg');
          if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
          hintTimerRef.current = setTimeout(() => {
            setPasteHint(null);
            setFloatingPastePos(null);
          }, 2200);
        } else {
          setFloatingPastePos(null);
        }
      } catch {
        setFloatingPastePos(null);
      } finally {
        pasteInFlightRef.current = false;
      }
    }, [onChange, setFloatingPastePos]);

    // Listen to document selectionchange and touchend events so mobile touch selection is reliably detected
    useEffect(() => {
      const handleDocSelection = () => {
        checkSelection();
      };
      document.addEventListener('selectionchange', handleDocSelection);
      document.addEventListener('touchend', handleDocSelection);
      return () => {
        document.removeEventListener('selectionchange', handleDocSelection);
        document.removeEventListener('touchend', handleDocSelection);
      };
    }, [checkSelection]);

    // Synchronize external value with innerHTML (without resetting cursor during typing)
    useEffect(() => {
      const el = editorRef.current;
      if (!el) return;

      if (!value) {
        lastEmittedValueRef.current = '';
        if (el.innerHTML !== '' && el.innerHTML !== '<br>') {
          el.innerHTML = '';
        }
        return;
      }

      const isDomEmpty = el.innerHTML === '' || el.innerHTML === '<br>';
      if (!isDomEmpty && value === lastEmittedValueRef.current) {
        return;
      }

      const currentMarkdown = htmlToWhatsAppMarkdown(el);
      if (isDomEmpty || currentMarkdown !== value) {
        // External update (recompose, clear, draft restore)
        lastEmittedValueRef.current = value;
        el.innerHTML = whatsAppMarkdownToHtml(value);
        if (isDomEmpty && document.activeElement === el) {
          focusEditorAndPlaceCaretAtEnd(el);
        }
      }
    }, [value]);

    useEffect(() => {
      if (autoFocus && editorRef.current) {
        editorRef.current.focus();
      }
    }, [autoFocus]);

    const handleInput = useCallback(() => {
      if (isComposingRef.current) return;
      const el = editorRef.current;
      if (!el) return;

      // Auto-format markdown delimiters if user typed closing *, _, ~, or `
      autoFormatMarkdownOnInput(el, (md) => {
        lastEmittedValueRef.current = md;
        onChange(md);
      });

      const md = htmlToWhatsAppMarkdown(el);
      const hasZeroWidthPlaceholder = (el.textContent || '').includes('\u200B');
      if (!md.trim() && !hasZeroWidthPlaceholder && el.innerHTML !== '' && el.innerHTML !== '<br>') {
        el.innerHTML = '';
      }
      lastEmittedValueRef.current = md;
      onChange(md);
      checkSelection();
    }, [onChange, checkSelection]);

    const handleKeyDown = useCallback(
      (e: React.KeyboardEvent<HTMLDivElement>) => {
        handleRichInputKeyDown(e, {
          editor: editorRef.current,
          value,
          onChange,
          onEnterSend,
          checkSelection,
          handleInput
        });
      },
      [onChange, onEnterSend, checkSelection, handleInput, value]
    );

    const handlePasteInternal = useCallback(
      (e: React.ClipboardEvent<HTMLDivElement>) => {
        if (onPaste) {
          onPaste(e);
          if (e.defaultPrevented) return;
        }

        // Check if there are attached files (handled by ChatRoom onPaste)
        const files = e.clipboardData?.files;
        if (files && files.length > 0) return;

        // Clean text paste (normalizes CRLF and collapses synthetic HTML <p>/<div> gaps)
        const plainText = e.clipboardData?.getData('text/plain') || '';
        const htmlText = e.clipboardData?.getData('text/html') || '';
        const text = cleanClipboardPasteText(plainText, htmlText || undefined);
        if (text) {
          e.preventDefault();
          const sel = window.getSelection();
          if (sel && sel.rangeCount > 0) {
            const range = sel.getRangeAt(0);
            range.deleteContents();
            const textNode = document.createTextNode(text);
            range.insertNode(textNode);
            range.setStartAfter(textNode);
            range.collapse(true);
            sel.removeAllRanges();
            sel.addRange(range);
          }
          handleInput();
        }
      },
      [onPaste, handleInput]
    );

    const isEmpty = !value || value.trim() === '';

    return (
      <div
        ref={containerRef}
        style={containerStyle}
        onTouchStart={(e) => {
          if (!(e.target as HTMLElement)?.closest?.('.wa-floating-paste-pill')) {
            setPasteHint(null);
          }
          handleTouchStart(e);
        }}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={() => handleTouchEnd()}
        onMouseDown={(e) => {
          if (!(e.target as HTMLElement)?.closest?.('.wa-floating-paste-pill')) {
            setPasteHint(null);
          }
          handleMouseDown(e);
        }}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onClick={handleClick}
        onContextMenu={handleContextMenu}
      >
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
          .wa-rich-input-content strong, .wa-rich-input-content b {
            font-weight: 700;
          }
          .wa-rich-input-content em, .wa-rich-input-content i {
            font-style: italic;
          }
          .wa-rich-input-content u {
            text-decoration: underline;
          }
          .wa-rich-input-content ::selection {
            background-color: rgba(0, 168, 132, 0.25);
            color: inherit;
          }
          .wa-rich-input-content del, .wa-rich-input-content s, .wa-rich-input-content strike {
            text-decoration: line-through;
          }
          .wa-rich-input-content code {
            font-family: monospace;
            background: rgba(0, 0, 0, 0.06);
            padding: 2px 4px;
            border-radius: 4px;
            font-size: 0.9em;
          }
          .wa-rich-input-content blockquote {
            border-left: 3px solid #00a884;
            padding-left: 8px;
            margin: 4px 0;
            color: inherit;
            opacity: 0.9;
            font-style: italic;
          }
          .wa-rich-input-content ul, .wa-rich-input-content ol {
            margin: 4px 0;
            padding-left: 20px;
          }
          .wa-rich-input-content:focus {
            outline: none !important;
          }
          .wa-rich-input-content p, .wa-rich-input-content div {
            margin: 0;
          }
        `}</style>

        {isEmpty && (
          <span style={placeholderStyle} aria-hidden="true">
            {placeholder}
          </span>
        )}

        <div
          ref={editorRef}
          contentEditable
          role="textbox"
          aria-multiline="true"
          aria-label={placeholder}
          spellCheck={true}
          onInput={(e) => {
            setPasteHint(null);
            setFloatingPastePos(null);
            handleInput();
          }}
          onKeyDown={(e) => {
            setPasteHint(null);
            setFloatingPastePos(null);
            handleKeyDown(e);
          }}
          onPaste={handlePasteInternal}
          onSelect={checkSelection}
          onKeyUp={checkSelection}
          onMouseUp={checkSelection}
          onCompositionStart={() => {
            isComposingRef.current = true;
          }}
          onCompositionEnd={() => {
            isComposingRef.current = false;
            handleInput();
          }}
          onFocus={() => {
            if (blurTimerRef.current) {
              clearTimeout(blurTimerRef.current);
              blurTimerRef.current = null;
            }
          }}
          onBlur={() => {
            if (blurTimerRef.current) clearTimeout(blurTimerRef.current);
            blurTimerRef.current = setTimeout(() => {
              checkSelection();
              if (!pasteInFlightRef.current && !pasteHint && !containerRef.current?.contains(document.activeElement)) {
                setFloatingPastePos(null);
              }
            }, 300);
          }}
          style={{
            ...defaultEditorStyle,
            ...style,
            ...(isExpanded
              ? {
                  ...expandedEditorStyle,
                  minHeight:
                    style?.minHeight && parseInt(String(style.minHeight), 10) > 180
                      ? style.minHeight
                      : expandedEditorStyle.minHeight,
                  maxHeight:
                    style?.maxHeight && String(style.maxHeight).includes('vh')
                      ? style.maxHeight
                      : expandedEditorStyle.maxHeight,
                  overflowY: 'auto'
                }
              : {})
          }}
          className={`wa-rich-input-content bare-input wa-bare-input ${isExpanded ? 'wa-rich-input-expanded' : ''} ${className || ''}`}
          enterKeyHint={onEnterSend ? 'send' : 'enter'}
          data-bare-input="true"
        />

        {/* In-app floating Paste pill when tapping/long-pressing without text selection */}
        {showFloatingPaste && floatingPastePos && (
          <FloatingPastePill pos={floatingPastePos} onPaste={handleFloatingPaste} hint={pasteHint} />
        )}
      </div>
    );
  }
);

WhatsAppRichInput.displayName = 'WhatsAppRichInput';
