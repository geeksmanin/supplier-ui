import React from 'react';
import { htmlToWhatsAppMarkdown, applyFormattingToEditor } from './WhatsAppFormattingToolbar';

/**
 * Handles markdown formatting shortcuts when pressing Space or Enter (e.g. **hello** + Space).
 */
export function handleMarkdownShortcutsOnKeyDown(
  e: React.KeyboardEvent<HTMLDivElement>,
  editor: HTMLElement,
  onChange: (markdown: string) => void
): boolean {
  if (e.key !== ' ' && e.key !== 'Enter') return false;

  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || !sel.isCollapsed) return false;
  const node = sel.anchorNode;
  if (!node || node.nodeType !== Node.TEXT_NODE) return false;

  const text = node.textContent || '';
  const caretOffset = sel.anchorOffset;
  const beforeCaret = text.slice(0, caretOffset);

  // 1. Block shortcuts on Space at start of line
  if (e.key === ' ') {
    // Quote "> "
    if (beforeCaret === '>' || beforeCaret.endsWith('\n>')) {
      e.preventDefault();
      const matchIndex = beforeCaret.lastIndexOf('>');
      const range = document.createRange();
      range.setStart(node, matchIndex);
      range.setEnd(node, caretOffset);
      range.deleteContents();
      const bq = document.createElement('blockquote');
      bq.style.borderLeft = '3px solid #00a884';
      bq.style.paddingLeft = '8px';
      bq.style.margin = '4px 0';
      bq.style.color = '#54656F';
      const textNode = document.createTextNode('\u200B');
      bq.appendChild(textNode);
      range.insertNode(bq);
      const newRange = document.createRange();
      newRange.setStart(textNode, 1);
      newRange.collapse(true);
      sel.removeAllRanges();
      sel.addRange(newRange);
      onChange(htmlToWhatsAppMarkdown(editor));
      return true;
    }

    // Bullet list "- " or "* "
    if (beforeCaret === '-' || beforeCaret === '*' || beforeCaret.endsWith('\n-') || beforeCaret.endsWith('\n*')) {
      e.preventDefault();
      const matchIndex = Math.max(beforeCaret.lastIndexOf('-'), beforeCaret.lastIndexOf('*'));
      const range = document.createRange();
      range.setStart(node, matchIndex);
      range.setEnd(node, caretOffset);
      range.deleteContents();
      const ul = document.createElement('ul');
      const li = document.createElement('li');
      const textNode = document.createTextNode('\u200B');
      li.appendChild(textNode);
      ul.appendChild(li);
      range.insertNode(ul);
      const newRange = document.createRange();
      newRange.setStart(textNode, 1);
      newRange.collapse(true);
      sel.removeAllRanges();
      sel.addRange(newRange);
      onChange(htmlToWhatsAppMarkdown(editor));
      return true;
    }

    // Numbered list "1. "
    if (beforeCaret === '1.' || beforeCaret.endsWith('\n1.')) {
      e.preventDefault();
      const matchIndex = beforeCaret.lastIndexOf('1.');
      const range = document.createRange();
      range.setStart(node, matchIndex);
      range.setEnd(node, caretOffset);
      range.deleteContents();
      const ol = document.createElement('ol');
      const li = document.createElement('li');
      const textNode = document.createTextNode('\u200B');
      li.appendChild(textNode);
      ol.appendChild(li);
      range.insertNode(ol);
      const newRange = document.createRange();
      newRange.setStart(textNode, 1);
      newRange.collapse(true);
      sel.removeAllRanges();
      sel.addRange(newRange);
      onChange(htmlToWhatsAppMarkdown(editor));
      return true;
    }
  }

  // 2. Inline shortcuts (Bold **, Bold *, Italic _, Strike ~, Code `)
  const boldDoubleMatch = beforeCaret.match(/\*\*([^*\s][^*]*?)\*\*$/);
  if (boldDoubleMatch && boldDoubleMatch.index !== undefined) {
    if (e.key === ' ') e.preventDefault();
    const matchStart = boldDoubleMatch.index;
    const matchEnd = caretOffset;
    const innerText = boldDoubleMatch[1];

    const range = document.createRange();
    range.setStart(node, matchStart);
    range.setEnd(node, matchEnd);
    range.deleteContents();

    const boldEl = document.createElement('strong');
    boldEl.textContent = innerText;
    range.insertNode(boldEl);

    const spaceText = e.key === ' ' ? '\u00A0' : '\u200B';
    const afterNode = document.createTextNode(spaceText);
    if (boldEl.nextSibling) {
      boldEl.parentNode?.insertBefore(afterNode, boldEl.nextSibling);
    } else {
      boldEl.parentNode?.appendChild(afterNode);
    }

    range.setStartAfter(afterNode);
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);

    onChange(htmlToWhatsAppMarkdown(editor));
    return true;
  }

  const boldSingleMatch = beforeCaret.match(/\*([^*\s][^*]*?)\*$/);
  if (boldSingleMatch && boldSingleMatch.index !== undefined) {
    if (e.key === ' ') e.preventDefault();
    const matchStart = boldSingleMatch.index;
    const matchEnd = caretOffset;
    const innerText = boldSingleMatch[1];

    const range = document.createRange();
    range.setStart(node, matchStart);
    range.setEnd(node, matchEnd);
    range.deleteContents();

    const boldEl = document.createElement('strong');
    boldEl.textContent = innerText;
    range.insertNode(boldEl);

    const spaceText = e.key === ' ' ? '\u00A0' : '\u200B';
    const afterNode = document.createTextNode(spaceText);
    if (boldEl.nextSibling) {
      boldEl.parentNode?.insertBefore(afterNode, boldEl.nextSibling);
    } else {
      boldEl.parentNode?.appendChild(afterNode);
    }

    range.setStartAfter(afterNode);
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);

    onChange(htmlToWhatsAppMarkdown(editor));
    return true;
  }

  const italicMatch = beforeCaret.match(/_([^_\s][^_]*?)_$/);
  if (italicMatch && italicMatch.index !== undefined) {
    if (e.key === ' ') e.preventDefault();
    const matchStart = italicMatch.index;
    const matchEnd = caretOffset;
    const innerText = italicMatch[1];

    const range = document.createRange();
    range.setStart(node, matchStart);
    range.setEnd(node, matchEnd);
    range.deleteContents();

    const italicEl = document.createElement('em');
    italicEl.textContent = innerText;
    range.insertNode(italicEl);

    const spaceText = e.key === ' ' ? '\u00A0' : '\u200B';
    const afterNode = document.createTextNode(spaceText);
    if (italicEl.nextSibling) {
      italicEl.parentNode?.insertBefore(afterNode, italicEl.nextSibling);
    } else {
      italicEl.parentNode?.appendChild(afterNode);
    }

    range.setStartAfter(afterNode);
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);

    onChange(htmlToWhatsAppMarkdown(editor));
    return true;
  }

  const strikeMatch = beforeCaret.match(/~([^~\s][^~]*?)~$/);
  if (strikeMatch && strikeMatch.index !== undefined) {
    if (e.key === ' ') e.preventDefault();
    const matchStart = strikeMatch.index;
    const matchEnd = caretOffset;
    const innerText = strikeMatch[1];

    const range = document.createRange();
    range.setStart(node, matchStart);
    range.setEnd(node, matchEnd);
    range.deleteContents();

    const strikeEl = document.createElement('del');
    strikeEl.textContent = innerText;
    range.insertNode(strikeEl);

    const spaceText = e.key === ' ' ? '\u00A0' : '\u200B';
    const afterNode = document.createTextNode(spaceText);
    if (strikeEl.nextSibling) {
      strikeEl.parentNode?.insertBefore(afterNode, strikeEl.nextSibling);
    } else {
      strikeEl.parentNode?.appendChild(afterNode);
    }

    range.setStartAfter(afterNode);
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);

    onChange(htmlToWhatsAppMarkdown(editor));
    return true;
  }

  const codeMatch = beforeCaret.match(/`([^`\s][^`]*?)`$/);
  if (codeMatch && codeMatch.index !== undefined) {
    if (e.key === ' ') e.preventDefault();
    const matchStart = codeMatch.index;
    const matchEnd = caretOffset;
    const innerText = codeMatch[1];

    const range = document.createRange();
    range.setStart(node, matchStart);
    range.setEnd(node, matchEnd);
    range.deleteContents();

    const codeEl = document.createElement('code');
    codeEl.textContent = innerText;
    codeEl.style.fontFamily = 'monospace';
    codeEl.style.background = 'rgba(0, 0, 0, 0.06)';
    codeEl.style.padding = '2px 4px';
    codeEl.style.borderRadius = '3px';
    range.insertNode(codeEl);

    const spaceText = e.key === ' ' ? '\u00A0' : '\u200B';
    const afterNode = document.createTextNode(spaceText);
    if (codeEl.nextSibling) {
      codeEl.parentNode?.insertBefore(afterNode, codeEl.nextSibling);
    } else {
      codeEl.parentNode?.appendChild(afterNode);
    }

    range.setStartAfter(afterNode);
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);

    onChange(htmlToWhatsAppMarkdown(editor));
    return true;
  }

  return false;
}

function insertCleanLineBreak(editor: HTMLElement, handleInput: () => void) {
  const sel = window.getSelection();
  if (sel && sel.rangeCount > 0) {
    const range = sel.getRangeAt(0);
    range.deleteContents();
    const br = document.createElement('br');
    range.insertNode(br);

    // A single trailing <br> at the end of a contentEditable block is treated by browsers
    // as a sentinel and does not visually move the caret onto the new line until a second
    // <br> is inserted. Append a marked sentinel <br> when at the end so the first Shift+Enter
    // (or mobile Enter) jumps to the new line immediately without adding extra markdown newlines.
    let next = br.nextSibling;
    while (next && next.nodeType === Node.TEXT_NODE && !(next.textContent || '')) {
      const empty = next;
      next = next.nextSibling;
      empty.parentNode?.removeChild(empty);
    }
    if (!next && !editor.querySelector('br[data-wa-sentinel="true"]')) {
      const sentinel = document.createElement('br');
      sentinel.setAttribute('data-wa-sentinel', 'true');
      br.parentNode?.insertBefore(sentinel, br.nextSibling);
    }

    range.setStartAfter(br);
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);
  }
  handleInput();
}

export function handleRichInputKeyDown(
  e: React.KeyboardEvent<HTMLDivElement>,
  params: {
    editor: HTMLElement | null;
    value: string | undefined;
    onChange: (markdown: string) => void;
    onEnterSend?: (text: string) => void;
    checkSelection: () => void;
    handleInput: () => void;
  }
) {
  const { editor, value, onChange, onEnterSend, checkSelection, handleInput } = params;
  if (!editor) return;

  const isMac = typeof navigator !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.platform);
  const modKey = isMac ? e.metaKey : e.ctrlKey;

  // Bold: Ctrl+B / Cmd+B
  if (modKey && e.key.toLowerCase() === 'b') {
    e.preventDefault();
    applyFormattingToEditor('bold', editor, onChange);
    checkSelection();
    return;
  }

  // Italic: Ctrl+I / Cmd+I
  if (modKey && e.key.toLowerCase() === 'i') {
    e.preventDefault();
    applyFormattingToEditor('italic', editor, onChange);
    checkSelection();
    return;
  }

  // Underline: Ctrl+U / Cmd+U
  if (modKey && e.key.toLowerCase() === 'u') {
    e.preventDefault();
    applyFormattingToEditor('underline', editor, onChange);
    checkSelection();
    return;
  }

  // Strikethrough: Ctrl+Shift+X / Cmd+Shift+X / Ctrl+Shift+S
  if (
    (modKey && e.shiftKey && e.key.toLowerCase() === 'x') ||
    (modKey && e.shiftKey && e.key.toLowerCase() === 's')
  ) {
    e.preventDefault();
    applyFormattingToEditor('strike', editor, onChange);
    checkSelection();
    return;
  }

  // Markdown shortcuts on Space or Shift+Enter (e.g. **hello** + Space, *hello* + Space, > + Space)
  if (e.key === ' ' || (e.key === 'Enter' && e.shiftKey)) {
    const handled = handleMarkdownShortcutsOnKeyDown(e, editor, onChange);
    if (handled) {
      checkSelection();
      return;
    }
  }

  // Enter key handling (Desktop: Plain Enter sends, Shift/Option/Cmd/Ctrl+Enter inserts line break;
  // Mobile when onEnterSend is omitted: Plain Enter also inserts a clean line break like WhatsApp)
  if (e.key === 'Enter' || e.keyCode === 13) {
    if (e.nativeEvent.isComposing || (e as any).isComposing) {
      return;
    }
    if (e.shiftKey || e.altKey || e.ctrlKey || e.metaKey || !onEnterSend) {
      e.preventDefault();
      insertCleanLineBreak(editor, handleInput);
    } else {
      // Plain Enter / Return on Desktop: Send message
      e.preventDefault();
      const text = htmlToWhatsAppMarkdown(editor) || value || '';
      onEnterSend(text);
    }
  }
}

