import type React from 'react';
import { FormattingType } from './WhatsAppFormattingToolbar.types';

/**
 * Escapes HTML characters to prevent XSS.
 */
export function escapeHTML(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Helper to wrap text with markdown delimiters while preserving whitespace.
 */
export function wrapWithDelimiters(text: string, delimiter: string): string {
  if (!text) return '';
  if (text.startsWith(delimiter) && text.endsWith(delimiter) && text.length >= 2 * delimiter.length) {
    return text;
  }
  const match = text.match(/^(\s*)([\s\S]*?)(\s*)$/);
  if (!match) return `${delimiter}${text}${delimiter}`;
  const [, leading, content, trailing] = match;
  if (!content) return leading + trailing;
  if (content.startsWith(delimiter) && content.endsWith(delimiter) && content.length >= 2 * delimiter.length) {
    return `${leading}${content}${trailing}`;
  }
  return `${leading}${delimiter}${content}${delimiter}${trailing}`;
}

/**
 * Helper to wrap text with HTML tags (e.g. <u>...</u>) while preserving whitespace.
 */
export function wrapWithHtmlTag(text: string, tag: string): string {
  if (!text) return '';
  const open = `<${tag}>`;
  const close = `</${tag}>`;
  if (text.startsWith(open) && text.endsWith(close) && text.length >= open.length + close.length) {
    return text;
  }
  const match = text.match(/^(\s*)([\s\S]*?)(\s*)$/);
  if (!match) return `${open}${text}${close}`;
  const [, leading, content, trailing] = match;
  if (!content) return leading + trailing;
  if (content.startsWith(open) && content.endsWith(close) && content.length >= open.length + close.length) {
    return `${leading}${content}${trailing}`;
  }
  return `${leading}${open}${content}${close}${trailing}`;
}

/**
 * Converts a contenteditable DOM element or HTML string into WhatsApp markdown.
 */
export function htmlToWhatsAppMarkdown(root: Node | string): string {
  if (typeof root === 'string') {
    if (typeof document === 'undefined') return root.replace(/\r\n?/g, '\n');
    const div = document.createElement('div');
    div.innerHTML = root;
    return htmlToWhatsAppMarkdown(div);
  }

  const appendBlockAware = (acc: string, node: Node, part: string): string => {
    if (!part) return acc;
    if (
      node.nodeType === Node.ELEMENT_NODE &&
      ['div', 'p'].includes((node as HTMLElement).tagName.toLowerCase()) &&
      part.startsWith('\n') &&
      part !== '\n' &&
      acc.endsWith('\n')
    ) {
      return acc + part.slice(1);
    }
    return acc + part;
  };

  function serializeNode(node: Node): string {
    if (node.nodeType === Node.TEXT_NODE) {
      return (node.textContent || '')
        .replace(/\r\n?/g, '\n')
        .replace(/\u00A0/g, ' ')
        .replace(/\u200B/g, '');
    }

    if (node.nodeType !== Node.ELEMENT_NODE) {
      return '';
    }

    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();

    if (tag === 'br') {
      if (el.getAttribute('data-wa-sentinel') === 'true') {
        return '';
      }
      return '\n';
    }

    const isBlockTag = tag === 'div' || tag === 'p' || tag === 'li';
    const childNodes = Array.from(el.childNodes);
    let childrenText = '';
    for (let i = 0; i < childNodes.length; i++) {
      const child = childNodes[i];
      // Strip single trailing browser sentinel <br> inside non-empty block nodes (e.g. <div>Line<br></div>)
      if (
        isBlockTag &&
        i === childNodes.length - 1 &&
        childNodes.length > 1 &&
        child.nodeType === Node.ELEMENT_NODE &&
        (child as HTMLElement).tagName.toLowerCase() === 'br'
      ) {
        const prev = childNodes[i - 1];
        const prevIsBr =
          prev.nodeType === Node.ELEMENT_NODE && (prev as HTMLElement).tagName.toLowerCase() === 'br';
        if (!prevIsBr && childrenText.length > 0) {
          continue;
        }
      }
      const part = serializeNode(child);
      childrenText = appendBlockAware(childrenText, child, part);
    }

    const fontWeight = el.style?.fontWeight || '';
    const fontStyle = el.style?.fontStyle || '';
    const textDecoration = el.style?.textDecoration || '';
    const fontFamily = el.style?.fontFamily || '';

    const isBold = tag === 'b' || tag === 'strong' || fontWeight === 'bold' || parseInt(fontWeight, 10) >= 600;
    const isItalic = tag === 'i' || tag === 'em' || fontStyle === 'italic';
    const isUnderline = tag === 'u' || (textDecoration.includes('underline') && !textDecoration.includes('line-through'));
    const isStrike = tag === 's' || tag === 'strike' || tag === 'del' || textDecoration.includes('line-through');
    const isCode = tag === 'code' || fontFamily.includes('monospace');

    let result = childrenText;

    if (isCode) {
      result = wrapWithDelimiters(result, '`');
    }
    if (isStrike) {
      result = wrapWithDelimiters(result, '~');
    }
    if (isUnderline) {
      result = wrapWithHtmlTag(result, 'u');
    }
    if (isItalic) {
      result = wrapWithDelimiters(result, '_');
    }
    if (isBold) {
      result = wrapWithDelimiters(result, '*');
    }

    if (tag === 'blockquote') {
      const lines = result.replace(/\n$/, '').split('\n');
      return lines.map((l) => `> ${l}`).join('\n') + '\n';
    }

    if (tag === 'li') {
      const parent = el.parentElement;
      if (parent && parent.tagName.toLowerCase() === 'ol') {
        const index = Array.from(parent.children).indexOf(el) + 1;
        return `${index}. ${result}\n`;
      } else {
        return `- ${result}\n`;
      }
    }

    if (tag === 'div' || tag === 'p') {
      if (result === '\n') return '\n';
      return result ? `\n${result}` : '';
    }

    return result;
  }

  let output = '';
  for (let i = 0; i < root.childNodes.length; i++) {
    const child = root.childNodes[i];
    output = appendBlockAware(output, child, serializeNode(child));
  }

  output = output.replace(/^\n/, '');
  return output;
}

/**
 * Extracts single-newline-preserving plain text from HTML clipboard fragments
 * (collapsing synthetic <p>/<div> block double-spacing while keeping explicit blank lines).
 */
export function extractCleanTextFromHtml(html: string): string {
  if (typeof document === 'undefined' || !html) return '';
  const container = document.createElement('div');
  container.innerHTML = html;
  container.querySelectorAll('style, script, meta, link, title').forEach((n) => n.remove());

  const BLOCK_TAGS = new Set([
    'p', 'div', 'li', 'blockquote', 'pre', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'tr', 'section', 'article', 'header', 'footer'
  ]);

  const lines: string[] = [];
  let currentLine = '';

  const flushLine = () => {
    lines.push(currentLine);
    currentLine = '';
  };

  const hasNonWhitespaceBefore = (children: ChildNode[], idx: number): boolean => {
    for (let j = 0; j < idx; j++) {
      const c = children[j];
      if (c.nodeType === Node.TEXT_NODE && (c.textContent || '').replace(/[\r\n\t \u00A0\u200B]/g, '').length > 0) {
        return true;
      }
      if (c.nodeType === Node.ELEMENT_NODE && (c as HTMLElement).tagName.toLowerCase() !== 'br') {
        if ((c.textContent || '').replace(/[\r\n\t \u00A0\u200B]/g, '').length > 0) return true;
      }
    }
    return false;
  };

  const walk = (node: Node, isPre: boolean) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const raw = (node.textContent || '').replace(/\r\n?/g, '\n').replace(/\u00A0/g, ' ').replace(/\u200B/g, '');
      if (isPre) {
        const parts = raw.split('\n');
        for (let i = 0; i < parts.length; i++) {
          if (i > 0) flushLine();
          currentLine += parts[i];
        }
      } else {
        currentLine += raw.replace(/[ \t]*\n[ \t]*/g, ' ');
      }
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;

    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();
    if (tag === 'br') {
      flushLine();
      return;
    }

    const isBlock = BLOCK_TAGS.has(tag);
    if (isBlock && currentLine.length > 0) {
      flushLine();
    }

    const childPre = isPre || tag === 'pre' || /pre/i.test(el.style?.whiteSpace || '');
    const children = Array.from(el.childNodes);
    for (let i = 0; i < children.length; i++) {
      const child = children[i];
      if (
        isBlock &&
        i === children.length - 1 &&
        child.nodeType === Node.ELEMENT_NODE &&
        (child as HTMLElement).tagName.toLowerCase() === 'br' &&
        hasNonWhitespaceBefore(children, i)
      ) {
        // Ignore browser sentinel <br> at the end of a non-empty block
        continue;
      }
      walk(child, childPre);
    }

    if (isBlock && currentLine.length > 0) {
      flushLine();
    }
  };

  Array.from(container.childNodes).forEach((child) => walk(child, false));
  if (currentLine.length > 0) {
    flushLine();
  }
  return lines.join('\n').replace(/^\n+|\n+$/g, '');
}

/**
 * Normalizes clipboard text pasted from any OS/app so CRLF (\r\n) or HTML <p>/<div> blocks
 * never introduce phantom blank line gaps inside contenteditable or pre-wrap bubbles.
 */
export function cleanClipboardPasteText(plainText: string, htmlText?: string): string {
  const normalizedPlain = (plainText || '')
    .replace(/\r\n?/g, '\n')
    .replace(/\u00A0/g, ' ')
    .replace(/\u200B/g, '');

  if (htmlText && !/<table[\s>]/i.test(htmlText) && /<(?:p|div|br|li|blockquote|pre|h[1-6]|tr)[\s>/]/i.test(htmlText)) {
    const fromHtml = extractCleanTextFromHtml(htmlText);
    if (fromHtml) {
      // If plainText has multi-line structure that HTML extraction collapsed into spaces
      // (e.g. source used CSS class `white-space: pre-wrap` without inline style or <br>),
      // keep normalizedPlain so line breaks are never lost.
      const countNonEmptyLines = (s: string) => s.split('\n').filter((line) => line.trim().length > 0).length;
      if (normalizedPlain.includes('\n') && countNonEmptyLines(fromHtml) < countNonEmptyLines(normalizedPlain)) {
        return normalizedPlain;
      }
      return fromHtml;
    }
  }
  return normalizedPlain;
}

/**
 * Normalizes message content before copying to clipboard so explicit newlines and
 * HTML line/block boundaries (<br>, <div>, <p>, <li>) are preserved cleanly.
 */
export function normalizeMessageTextForCopy(text: string): string {
  if (!text) return '';
  return text
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(?:p|div|li|blockquote|pre|h[1-6]|tr)>/gi, '\n')
    .replace(/<(?:p|div|li|blockquote|pre|h[1-6]|tr)(?:\s[^>]*)?>/gi, '')
    .replace(/\r\n?/g, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Inserts cleaned, newline-preserving clipboard text into a controlled <textarea> at the active selection.
 */
export function applyCleanedPasteToTextarea(
  e: React.ClipboardEvent<HTMLTextAreaElement>,
  currentValue: string,
  onUpdate: (nextValue: string) => void,
  textareaRef?: React.RefObject<HTMLTextAreaElement | null>
): void {
  const plainText = e.clipboardData?.getData('text/plain') || '';
  const htmlText = e.clipboardData?.getData('text/html') || '';
  const cleaned = cleanClipboardPasteText(plainText, htmlText || undefined);
  if (!cleaned) return;

  e.preventDefault();
  const el = e.currentTarget;
  const start = el.selectionStart ?? currentValue.length;
  const end = el.selectionEnd ?? currentValue.length;
  const nextValue = currentValue.slice(0, start) + cleaned + currentValue.slice(end);
  onUpdate(nextValue);

  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(() => {
      const target = textareaRef?.current;
      if (target) {
        const caret = start + cleaned.length;
        target.selectionStart = caret;
        target.selectionEnd = caret;
      }
    });
  }
}

const INTERNAL_CLIPBOARD_KEY = 'samwad_internal_clipboard_v1';
let memoryInternalClipboard = '';

function saveInternalClipboardFallback(text: string): void {
  const normalized = cleanClipboardPasteText(text);
  memoryInternalClipboard = normalized;
  if (typeof window !== 'undefined' && window.sessionStorage) {
    try {
      window.sessionStorage.setItem(INTERNAL_CLIPBOARD_KEY, normalized);
    } catch {}
  }
}

function getInternalClipboardFallback(): string {
  if (memoryInternalClipboard) return memoryInternalClipboard;
  if (typeof window !== 'undefined' && window.sessionStorage) {
    try {
      return window.sessionStorage.getItem(INTERNAL_CLIPBOARD_KEY) || '';
    } catch {}
  }
  return '';
}

function getCapacitorClipboardPlugin(): {
  kind: 'samvad' | 'capacitor';
  read?: () => Promise<{ value?: string; html?: string }>;
  write?: (opts: { string: string }) => Promise<void>;
} | null {
  if (typeof window === 'undefined') return null;
  const plugins = (window as unknown as { Capacitor?: { Plugins?: Record<string, unknown> } }).Capacitor?.Plugins;
  if (!plugins) return null;
  const samvad = plugins.SamvadClipboard as {
    read?: () => Promise<{ value?: string; html?: string }>;
    write?: (opts: { string: string }) => Promise<void>;
  } | undefined;
  if (samvad && (typeof samvad.read === 'function' || typeof samvad.write === 'function')) {
    return { kind: 'samvad', read: samvad.read, write: samvad.write };
  }
  const official = plugins.Clipboard as {
    read?: () => Promise<{ value?: string }>;
    write?: (opts: { string: string }) => Promise<void>;
  } | undefined;
  if (official && (typeof official.read === 'function' || typeof official.write === 'function')) {
    return { kind: 'capacitor', read: official.read, write: official.write };
  }
  return null;
}

export interface ClipboardReadResult {
  text: string;
  source: 'native' | 'system' | 'internal' | 'none';
  denied: boolean;
}

/**
 * Writes text to native Capacitor clipboard (if present) and navigator.clipboard,
 * while always saving an in-app fallback copy so restricted Android WebViews can still paste copied chat text.
 */
export async function writeCleanClipboardText(text: string): Promise<boolean> {
  const normalized = cleanClipboardPasteText(text);
  saveInternalClipboardFallback(normalized);

  const capPlugin = getCapacitorClipboardPlugin();
  if (capPlugin?.write) {
    try {
      await capPlugin.write({ string: normalized });
      return true;
    } catch {}
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(normalized);
      return true;
    } catch {}
  }
  return Boolean(normalized);
}

/**
 * Reads clipboard safely across Android Capacitor APK WebViews, Android Chrome, iOS Safari, and Desktop:
 * 1. Native SamvadClipboard / Capacitor Clipboard plugin (when running inside native APK)
 * 2. Web Clipboard API: only calls read() first when clipboard-read is already 'granted', otherwise calls
 *    readText() first on the live user gesture so Android Chrome transient activation is never wasted.
 * 3. Internal Samwad copy fallback when OS clipboard read is denied/unavailable (older APK WebView).
 */
export async function readCleanClipboardTextWithStatus(): Promise<ClipboardReadResult> {
  const capPlugin = getCapacitorClipboardPlugin();
  if (capPlugin?.read) {
    try {
      const nativeRes = await capPlugin.read();
      const cleanedNative = cleanClipboardPasteText(nativeRes?.value || '', nativeRes?.html || undefined);
      if (cleanedNative) {
        return { text: cleanedNative, source: 'native', denied: false };
      }
      return { text: '', source: 'none', denied: false };
    } catch {}
  }

  let plainText = '';
  let htmlText = '';
  let osDenied = false;

  if (typeof navigator !== 'undefined' && navigator.clipboard) {
    let canTryRichRead = false;
    if (typeof navigator.clipboard.read === 'function') {
      try {
        if (navigator.permissions && typeof navigator.permissions.query === 'function') {
          const perm = await navigator.permissions.query({ name: 'clipboard-read' as PermissionName });
          canTryRichRead = perm.state === 'granted';
        }
      } catch {
        canTryRichRead = false;
      }
    }

    if (canTryRichRead) {
      try {
        const items = await navigator.clipboard.read();
        for (const item of items) {
          if (!htmlText && item.types.includes('text/html')) {
            const blob = await item.getType('text/html');
            htmlText = await blob.text();
          }
          if (!plainText && item.types.includes('text/plain')) {
            const blob = await item.getType('text/plain');
            plainText = await blob.text();
          }
        }
      } catch {
        osDenied = true;
      }
    }

    if (!plainText && !htmlText && typeof navigator.clipboard.readText === 'function') {
      try {
        plainText = await navigator.clipboard.readText();
        osDenied = false;
      } catch {
        osDenied = true;
      }
    } else if (!canTryRichRead && typeof navigator.clipboard.readText !== 'function') {
      osDenied = true;
    }
  } else {
    osDenied = true;
  }

  const cleaned = cleanClipboardPasteText(plainText, htmlText || undefined);
  if (cleaned) {
    return { text: cleaned, source: 'system', denied: false };
  }

  if (osDenied) {
    const fallback = getInternalClipboardFallback();
    if (fallback) {
      return { text: fallback, source: 'internal', denied: false };
    }
    return { text: '', source: 'none', denied: true };
  }

  return { text: '', source: 'none', denied: false };
}

/**
 * Reads clipboard via native plugin or Clipboard API and normalizes line breaks cleanly.
 */
export async function readCleanClipboardText(): Promise<string> {
  const res = await readCleanClipboardTextWithStatus();
  return res.text;
}

/**
 * Converts WhatsApp markdown into rich HTML suitable for contenteditable rendering.
 */
export function whatsAppMarkdownToHtml(markdown: string | null | undefined): string {
  if (!markdown) return '';

  let parsed = escapeHTML(markdown.replace(/\r\n?/g, '\n'));

  // Monospace / Code: `code`
  parsed = parsed.replace(/`([^`\n]+?)`/g, '<code style="background: rgba(0,0,0,0.06); padding: 2px 4px; border-radius: 4px; font-family: monospace; font-size: 0.9em;">$1</code>');

  // Strikethrough: ~text~
  parsed = parsed.replace(/~([^~\n]+?)~/g, '<del>$1</del>');

  // Underline: <u>text</u> or <ins>text</ins>
  parsed = parsed.replace(/(?:&lt;u&gt;|<ins>)([\s\S]*?)(?:&lt;\/u&gt;|<\/ins>)/gi, '<u>$1</u>');

  // Italic: _text_
  parsed = parsed.replace(/_([^_\n]+?)_/g, '<em>$1</em>');

  // Bold: **text** or *text*
  parsed = parsed.replace(/\*\*([^*\n]+?)\*\*/g, '<strong>$1</strong>');
  parsed = parsed.replace(/\*([^*\n]+?)\*/g, '<strong>$1</strong>');

  // Blockquotes: > quote
  parsed = parsed.replace(/(?:^|\n)&gt;\s?(.*?)(?=\n|$)/g, '<blockquote style="border-left: 3px solid #00a884; padding-left: 8px; margin: 4px 0; color: inherit; opacity: 0.9; font-style: italic;">$1</blockquote>');

  // Numbered Lists: 1. text
  parsed = parsed.replace(/(?:^|\n)(\d+)\.\s+(.*?)(?=\n|$)/g, '<div style="display: flex; gap: 6px; margin: 2px 0;"><span style="color: inherit; opacity: 0.75; font-weight: 600;">$1.</span><span>$2</span></div>');

  // Bullet Lists: - text or • text
  parsed = parsed.replace(/(?:^|\n)[-•*]\s+(.*?)(?=\n|$)/g, '<div style="display: flex; gap: 6px; margin: 2px 0;"><span style="color: inherit; opacity: 0.75; font-weight: bold;">•</span><span>$1</span></div>');

  // Block elements already break lines; avoid trailing <br> gap right after them
  parsed = parsed.replace(/(<\/blockquote>|<\/div>)\n/g, '$1');

  // Convert newlines to <br>
  parsed = parsed.replace(/\n/g, '<br>');

  return parsed;
}

type InlineFormatTag = 'strong' | 'em' | 'u' | 'del' | 'code';

const BLOCK_BOUNDARY_TAGS = new Set(['br', 'div', 'p', 'li', 'blockquote', 'ul', 'ol', 'tr', 'td', 'th']);

function matchesFormattingTag(el: HTMLElement, tagName: InlineFormatTag): boolean {
  const tag = el.tagName.toLowerCase();
  const fw = el.style?.fontWeight || '';
  const fs = el.style?.fontStyle || '';
  const td = el.style?.textDecoration || '';
  const ff = el.style?.fontFamily || '';

  switch (tagName) {
    case 'strong':
      return tag === 'b' || tag === 'strong' || fw === 'bold' || parseInt(fw, 10) >= 600;
    case 'em':
      return tag === 'i' || tag === 'em' || fs === 'italic';
    case 'u':
      return tag === 'u' || (td.includes('underline') && !td.includes('line-through'));
    case 'del':
      return tag === 's' || tag === 'strike' || tag === 'del' || td.includes('line-through');
    case 'code':
      return tag === 'code' || ff.includes('monospace');
  }
}

function createFormattingElement(tagName: InlineFormatTag): HTMLElement {
  const wrapper = document.createElement(tagName);
  if (tagName === 'strong') wrapper.style.fontWeight = 'bold';
  if (tagName === 'em') wrapper.style.fontStyle = 'italic';
  if (tagName === 'u') wrapper.style.textDecoration = 'underline';
  if (tagName === 'del') wrapper.style.textDecoration = 'line-through';
  if (tagName === 'code') {
    wrapper.style.fontFamily = 'monospace';
    wrapper.style.background = 'rgba(0, 0, 0, 0.06)';
    wrapper.style.padding = '2px 4px';
    wrapper.style.borderRadius = '3px';
    wrapper.style.fontSize = '0.9em';
  }
  return wrapper;
}

function hasTagAncestor(node: Node | null, editor: HTMLElement, tagName: InlineFormatTag): boolean {
  let curr: Node | null = node;
  while (curr && curr !== editor) {
    if (curr.nodeType === Node.ELEMENT_NODE && matchesFormattingTag(curr as HTMLElement, tagName)) {
      return true;
    }
    curr = curr.parentNode;
  }
  return false;
}

function getIntersectingTextNodes(editor: HTMLElement, range: Range, includeWhitespace = false): Text[] {
  const nodes: Text[] = [];
  const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
  const nodeRange = document.createRange();
  let curr = walker.nextNode();
  while (curr) {
    const textNode = curr as Text;
    const raw = textNode.textContent || '';
    const hasContent = includeWhitespace
      ? raw.replace(/\u200B/g, '').length > 0
      : raw.replace(/[\u200B\u00A0\s]/g, '').length > 0;
    if (hasContent) {
      nodeRange.selectNodeContents(textNode);
      if (
        range.compareBoundaryPoints(Range.END_TO_START, nodeRange) < 0 &&
        range.compareBoundaryPoints(Range.START_TO_END, nodeRange) > 0
      ) {
        nodes.push(textNode);
      }
    }
    curr = walker.nextNode();
  }
  return nodes;
}

function isFormatActiveInRange(editor: HTMLElement, range: Range, tagName: InlineFormatTag): boolean {
  if (range.collapsed) {
    return hasTagAncestor(range.startContainer, editor, tagName);
  }
  const visibleNodes = getIntersectingTextNodes(editor, range, false);
  if (visibleNodes.length === 0) {
    return hasTagAncestor(range.startContainer, editor, tagName);
  }
  return visibleNodes.every((t) => hasTagAncestor(t, editor, tagName));
}

function insertSelectionMarkers(range: Range): { startMarker: Comment; endMarker: Comment } {
  const endMarker = document.createComment('wa-sel-end');
  const endRange = range.cloneRange();
  endRange.collapse(false);
  endRange.insertNode(endMarker);

  const startMarker = document.createComment('wa-sel-start');
  const startRange = range.cloneRange();
  startRange.collapse(true);
  startRange.insertNode(startMarker);

  return { startMarker, endMarker };
}

function unwrapElement(el: HTMLElement) {
  const parent = el.parentNode;
  if (!parent) return;
  while (el.firstChild) {
    parent.insertBefore(el.firstChild, el);
  }
  parent.removeChild(el);
}

function hasMeaningfulFragment(frag: DocumentFragment): boolean {
  if ((frag.textContent || '').length > 0) return true;
  return frag.querySelector('br, img, code, strong, b, em, i, u, del, s, strike, span') !== null;
}

function removeFormattingWithMarkers(
  editor: HTMLElement,
  tagName: InlineFormatTag,
  startMarker: Comment,
  endMarker: Comment
) {
  const activeRange = document.createRange();
  activeRange.setStartAfter(startMarker);
  activeRange.setEndBefore(endMarker);

  const matchingEls: HTMLElement[] = [];
  const allEls = editor.querySelectorAll('*');
  allEls.forEach((node) => {
    const el = node as HTMLElement;
    if (!matchesFormattingTag(el, tagName)) return;
    const elRange = document.createRange();
    elRange.selectNodeContents(el);
    const intersects =
      activeRange.compareBoundaryPoints(Range.END_TO_START, elRange) < 0 &&
      activeRange.compareBoundaryPoints(Range.START_TO_END, elRange) > 0;
    if (intersects || el.contains(startMarker) || el.contains(endMarker)) {
      matchingEls.push(el);
    }
  });

  // Process innermost matching tags first so nested splits remain accurate
  for (let i = matchingEls.length - 1; i >= 0; i--) {
    const fmtEl = matchingEls[i];
    if (!fmtEl.parentNode) continue;

    if (fmtEl.contains(endMarker)) {
      const rAfter = document.createRange();
      rAfter.setStartAfter(endMarker);
      rAfter.setEnd(fmtEl, fmtEl.childNodes.length);
      const afterFrag = rAfter.extractContents();
      if (hasMeaningfulFragment(afterFrag)) {
        const afterClone = fmtEl.cloneNode(false) as HTMLElement;
        afterClone.appendChild(afterFrag);
        fmtEl.parentNode.insertBefore(afterClone, fmtEl.nextSibling);
      }
    }

    if (fmtEl.contains(startMarker)) {
      const rBefore = document.createRange();
      rBefore.setStart(fmtEl, 0);
      rBefore.setEndBefore(startMarker);
      const beforeFrag = rBefore.extractContents();
      if (hasMeaningfulFragment(beforeFrag)) {
        const beforeClone = fmtEl.cloneNode(false) as HTMLElement;
        beforeClone.appendChild(beforeFrag);
        fmtEl.parentNode.insertBefore(beforeClone, fmtEl);
      }
    }

    unwrapElement(fmtEl);
  }
}

function getLineInlineGroups(editor: HTMLElement, startMarker: Comment, endMarker: Comment): Text[][] {
  const groups: Text[][] = [];
  let currentGroup: Text[] = [];
  let inside = false;

  const flush = () => {
    if (currentGroup.length > 0) {
      groups.push(currentGroup);
      currentGroup = [];
    }
  };

  const walk = (node: Node) => {
    if (node === startMarker) {
      inside = true;
      return;
    }
    if (node === endMarker) {
      inside = false;
      flush();
      return;
    }
    if (node.nodeType === Node.ELEMENT_NODE) {
      const tag = (node as HTMLElement).tagName.toLowerCase();
      if (BLOCK_BOUNDARY_TAGS.has(tag)) {
        if (inside) flush();
      }
      const children = Array.from(node.childNodes);
      for (const child of children) {
        walk(child);
      }
      if (BLOCK_BOUNDARY_TAGS.has(tag) && inside) {
        flush();
      }
      return;
    }
    if (node.nodeType === Node.TEXT_NODE && inside) {
      const textNode = node as Text;
      if ((textNode.textContent || '').replace(/\u200B/g, '').length > 0) {
        currentGroup.push(textNode);
      }
    }
  };

  walk(editor);
  flush();
  return groups;
}

function toggleFormattingTag(
  tagName: InlineFormatTag,
  editor: HTMLElement,
  selection: Selection
) {
  if (!selection || selection.rangeCount === 0) return;
  const range = selection.getRangeAt(0);

  if (range.collapsed) {
    // If caret is already inside this formatting tag, step cursor outside a split or right after it
    let activeEl: HTMLElement | null = null;
    let curr: Node | null = range.startContainer;
    while (curr && curr !== editor) {
      if (curr.nodeType === Node.ELEMENT_NODE && matchesFormattingTag(curr as HTMLElement, tagName)) {
        activeEl = curr as HTMLElement;
        break;
      }
      curr = curr.parentNode;
    }
    if (activeEl) {
      const afterRange = document.createRange();
      afterRange.setStartAfter(activeEl);
      afterRange.collapse(true);
      const zeroWidth = document.createTextNode('\u200B');
      afterRange.insertNode(zeroWidth);
      const newRange = document.createRange();
      newRange.setStart(zeroWidth, 1);
      newRange.collapse(true);
      selection.removeAllRanges();
      selection.addRange(newRange);
      return;
    }

    const el = createFormattingElement(tagName);
    const zeroWidth = document.createTextNode('\u200B');
    el.appendChild(zeroWidth);
    range.insertNode(el);
    const newRange = document.createRange();
    newRange.setStart(zeroWidth, 1);
    newRange.collapse(true);
    selection.removeAllRanges();
    selection.addRange(newRange);
    return;
  }

  const shouldDisable = isFormatActiveInRange(editor, range, tagName);
  const { startMarker, endMarker } = insertSelectionMarkers(range);

  try {
    // Always remove existing/partial matching tags inside range first (prevents double-nesting!)
    removeFormattingWithMarkers(editor, tagName, startMarker, endMarker);

    if (!shouldDisable) {
      const groups = getLineInlineGroups(editor, startMarker, endMarker);
      for (const group of groups) {
        const firstText = group[0];
        const lastText = group[group.length - 1];
        const segRange = document.createRange();
        segRange.setStartBefore(firstText);
        segRange.setEndAfter(lastText);

        const wrapper = createFormattingElement(tagName);
        try {
          segRange.surroundContents(wrapper);
        } catch {
          const fragment = segRange.extractContents();
          wrapper.appendChild(fragment);
          segRange.insertNode(wrapper);
        }
      }
    }

    const restoredRange = document.createRange();
    restoredRange.setStartAfter(startMarker);
    restoredRange.setEndBefore(endMarker);
    selection.removeAllRanges();
    selection.addRange(restoredRange);
  } finally {
    startMarker.remove();
    endMarker.remove();
  }
}

/**
 * Helper to apply WhatsApp formatting directly to a contenteditable editor.
 */
export function applyFormattingToEditor(
  type: FormattingType,
  editor: HTMLElement | null,
  onContentChange?: (markdown: string) => void
) {
  if (!editor) return;

  const selection = window.getSelection();
  let rangeToFormat: Range | null = null;
  if (selection && selection.rangeCount > 0 && !selection.isCollapsed && editor.contains(selection.anchorNode)) {
    try {
      rangeToFormat = selection.getRangeAt(0).cloneRange();
    } catch {}
  }

  editor.focus({ preventScroll: true });

  if (rangeToFormat && selection) {
    try {
      selection.removeAllRanges();
      selection.addRange(rangeToFormat);
    } catch {}
  }

  switch (type) {
    case 'bold': {
      if (selection) {
        toggleFormattingTag('strong', editor, selection);
      }
      break;
    }
    case 'italic': {
      if (selection) {
        toggleFormattingTag('em', editor, selection);
      }
      break;
    }
    case 'underline': {
      if (selection) {
        toggleFormattingTag('u', editor, selection);
      }
      break;
    }
    case 'strike': {
      if (selection) {
        toggleFormattingTag('del', editor, selection);
      }
      break;
    }
    case 'code': {
      if (selection) {
        toggleFormattingTag('code', editor, selection);
      }
      break;
    }
    case 'numbered_list': {
      if (!selection || selection.rangeCount === 0) break;
      const range = selection.getRangeAt(0);
      const ol = document.createElement('ol');
      const li = document.createElement('li');
      if (range.collapsed) {
        const textNode = document.createTextNode('\u200B');
        li.appendChild(textNode);
        ol.appendChild(li);
        range.insertNode(ol);
        const newRange = document.createRange();
        newRange.setStart(textNode, 1);
        newRange.collapse(true);
        selection.removeAllRanges();
        selection.addRange(newRange);
      } else {
        li.appendChild(range.extractContents());
        ol.appendChild(li);
        range.insertNode(ol);
      }
      break;
    }
    case 'bullet_list': {
      if (!selection || selection.rangeCount === 0) break;
      const range = selection.getRangeAt(0);
      const ul = document.createElement('ul');
      const li = document.createElement('li');
      if (range.collapsed) {
        const textNode = document.createTextNode('\u200B');
        li.appendChild(textNode);
        ul.appendChild(li);
        range.insertNode(ul);
        const newRange = document.createRange();
        newRange.setStart(textNode, 1);
        newRange.collapse(true);
        selection.removeAllRanges();
        selection.addRange(newRange);
      } else {
        li.appendChild(range.extractContents());
        ul.appendChild(li);
        range.insertNode(ul);
      }
      break;
    }
    case 'quote': {
      if (!selection || selection.rangeCount === 0) break;
      const range = selection.getRangeAt(0);
      let parentQuote: HTMLElement | null = null;
      let curr: Node | null = range.commonAncestorContainer;
      while (curr && curr !== editor) {
        if (curr.nodeType === Node.ELEMENT_NODE && (curr as HTMLElement).tagName.toLowerCase() === 'blockquote') {
          parentQuote = curr as HTMLElement;
          break;
        }
        curr = curr.parentNode;
      }

      if (parentQuote) {
        const fragment = document.createDocumentFragment();
        while (parentQuote.firstChild) {
          fragment.appendChild(parentQuote.firstChild);
        }
        parentQuote.parentNode?.replaceChild(fragment, parentQuote);
      } else {
        const bq = document.createElement('blockquote');
        bq.style.borderLeft = '3px solid #00a884';
        bq.style.paddingLeft = '8px';
        bq.style.margin = '4px 0';
        bq.style.color = '#54656F';
        if (range.collapsed) {
          const textNode = document.createTextNode('\u200B');
          bq.appendChild(textNode);
          range.insertNode(bq);
          const newRange = document.createRange();
          newRange.setStart(textNode, 1);
          newRange.collapse(true);
          selection.removeAllRanges();
          selection.addRange(newRange);
        } else {
          bq.appendChild(range.extractContents());
          range.insertNode(bq);
        }
      }
      break;
    }
  }

  try {
    editor.dispatchEvent(new Event('input', { bubbles: true }));
    document.dispatchEvent(new Event('selectionchange'));
  } catch {}

  if (onContentChange) {
    onContentChange(htmlToWhatsAppMarkdown(editor));
  }
}

export function detectActiveFormatting(editor: HTMLElement | null): {
  activeFormats: Record<string, boolean>;
  hasSelection: boolean;
  selectedRange: Range | null;
} {
  if (typeof document === 'undefined' || !editor) {
    return { activeFormats: {}, hasSelection: false, selectedRange: null };
  }

  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || !editor.contains(sel.anchorNode)) {
    return { activeFormats: {}, hasSelection: false, selectedRange: null };
  }

  const activeRange = sel.getRangeAt(0);
  const selectedText = sel.toString();
  const hasSelection = selectedText.length > 0;
  let selectedRange: Range | null = null;
  if (hasSelection) {
    try {
      selectedRange = activeRange.cloneRange();
    } catch {}
  }

  const isBold = isFormatActiveInRange(editor, activeRange, 'strong');
  const isItalic = isFormatActiveInRange(editor, activeRange, 'em');
  const isUnderline = isFormatActiveInRange(editor, activeRange, 'u');
  const isStrike = isFormatActiveInRange(editor, activeRange, 'del');
  const isCode = isFormatActiveInRange(editor, activeRange, 'code');

  let isQuote = false;
  let isNumbered = false;
  let isBullet = false;

  let curr: Node | null = sel.anchorNode;
  while (curr && curr !== editor) {
    if (curr.nodeType === Node.ELEMENT_NODE) {
      const el = curr as HTMLElement;
      const tag = el.tagName.toLowerCase();
      if (tag === 'blockquote') {
        isQuote = true;
      }
      if (tag === 'ol' || (tag === 'li' && el.parentElement?.tagName.toLowerCase() === 'ol')) {
        isNumbered = true;
      }
      if (tag === 'ul' || (tag === 'li' && el.parentElement?.tagName.toLowerCase() === 'ul')) {
        isBullet = true;
      }
    }
    curr = curr.parentNode;
  }

  return {
    activeFormats: {
      bold: isBold,
      italic: isItalic,
      underline: isUnderline,
      strike: isStrike,
      code: isCode,
      numbered_list: isNumbered,
      bullet_list: isBullet,
      quote: isQuote
    },
    hasSelection,
    selectedRange
  };
}

/**
 * Inserts an emoji at the current caret position in the contenteditable editor.
 */
export function insertEmojiToEditor(
  editor: HTMLElement | null,
  emoji: string,
  onContentChange?: (markdown: string) => void
) {
  if (!editor) return;
  editor.focus();

  const sel = window.getSelection();
  if (sel && sel.rangeCount > 0 && editor.contains(sel.anchorNode)) {
    const range = sel.getRangeAt(0);
    range.deleteContents();
    const textNode = document.createTextNode(emoji);
    range.insertNode(textNode);
    range.setStartAfter(textNode);
    range.setEndAfter(textNode);
    sel.removeAllRanges();
    sel.addRange(range);
  } else {
    const textNode = document.createTextNode(emoji);
    editor.appendChild(textNode);
    const range = document.createRange();
    range.setStartAfter(textNode);
    range.collapse(true);
    sel?.removeAllRanges();
    sel?.addRange(range);
  }

  try {
    editor.dispatchEvent(new Event('input', { bubbles: true }));
    document.dispatchEvent(new Event('selectionchange'));
  } catch {}

  if (onContentChange) {
    onContentChange(htmlToWhatsAppMarkdown(editor));
  }
}

/**
 * Detects typed WhatsApp markdown delimiters (*bold*, _italic_, ~strike~, `code`)
 * right before the cursor and converts them into rich formatting on the fly.
 */
export function autoFormatMarkdownOnInput(
  editor: HTMLElement,
  onContentChange?: (markdown: string) => void
): boolean {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || !sel.isCollapsed) return false;
  const node = sel.anchorNode;
  if (!node || node.nodeType !== Node.TEXT_NODE) return false;

  const text = node.textContent || '';
  const caretOffset = sel.anchorOffset;
  const beforeCaret = text.slice(0, caretOffset);

  // Double-asterisk Bold **word**
  const boldDoubleMatch = beforeCaret.match(/\*\*([^*\s][^*]*?)\*\*$/);
  if (boldDoubleMatch && boldDoubleMatch.index !== undefined) {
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

    const afterNode = document.createTextNode('\u200B');
    if (boldEl.nextSibling) {
      boldEl.parentNode?.insertBefore(afterNode, boldEl.nextSibling);
    } else {
      boldEl.parentNode?.appendChild(afterNode);
    }

    range.setStartAfter(afterNode);
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);

    onContentChange?.(htmlToWhatsAppMarkdown(editor));
    return true;
  }

  // Single-asterisk Bold *word*
  const boldMatch = beforeCaret.match(/\*([^*\s][^*]*?)\*$/);
  if (boldMatch && boldMatch.index !== undefined) {
    const matchStart = boldMatch.index;
    const matchEnd = caretOffset;
    const innerText = boldMatch[1];

    const range = document.createRange();
    range.setStart(node, matchStart);
    range.setEnd(node, matchEnd);
    range.deleteContents();

    const boldEl = document.createElement('strong');
    boldEl.textContent = innerText;
    range.insertNode(boldEl);

    const afterNode = document.createTextNode('\u200B');
    if (boldEl.nextSibling) {
      boldEl.parentNode?.insertBefore(afterNode, boldEl.nextSibling);
    } else {
      boldEl.parentNode?.appendChild(afterNode);
    }

    range.setStartAfter(afterNode);
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);

    onContentChange?.(htmlToWhatsAppMarkdown(editor));
    return true;
  }

  // Italic _word_
  const italicMatch = beforeCaret.match(/_([^_\s][^_]*?)_$/);
  if (italicMatch && italicMatch.index !== undefined) {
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

    const afterNode = document.createTextNode('\u200B');
    if (italicEl.nextSibling) {
      italicEl.parentNode?.insertBefore(afterNode, italicEl.nextSibling);
    } else {
      italicEl.parentNode?.appendChild(afterNode);
    }

    range.setStartAfter(afterNode);
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);

    onContentChange?.(htmlToWhatsAppMarkdown(editor));
    return true;
  }

  // Strike ~word~
  const strikeMatch = beforeCaret.match(/~([^~\s][^~]*?)~$/);
  if (strikeMatch && strikeMatch.index !== undefined) {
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

    const afterNode = document.createTextNode('\u200B');
    if (strikeEl.nextSibling) {
      strikeEl.parentNode?.insertBefore(afterNode, strikeEl.nextSibling);
    } else {
      strikeEl.parentNode?.appendChild(afterNode);
    }

    range.setStartAfter(afterNode);
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);

    onContentChange?.(htmlToWhatsAppMarkdown(editor));
    return true;
  }

  // Code `word`
  const codeMatch = beforeCaret.match(/`([^`\s][^`]*?)`$/);
  if (codeMatch && codeMatch.index !== undefined) {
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

    const afterNode = document.createTextNode('\u200B');
    if (codeEl.nextSibling) {
      codeEl.parentNode?.insertBefore(afterNode, codeEl.nextSibling);
    } else {
      codeEl.parentNode?.appendChild(afterNode);
    }

    range.setStartAfter(afterNode);
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);

    onContentChange?.(htmlToWhatsAppMarkdown(editor));
    return true;
  }

  return false;
}

/**
 * Helper to apply WhatsApp markdown formatting to a textarea (legacy support).
 */
export function applyFormattingToTextarea(
  type: FormattingType,
  textarea: HTMLTextAreaElement | null,
  setInputText: (val: string) => void
) {
  if (!textarea) return;
  const start = textarea.selectionStart ?? 0;
  const end = textarea.selectionEnd ?? 0;
  const text = textarea.value;
  const selectedText = text.substring(start, end);

  let newText = '';
  let newStart = start;
  let newEnd = end;

  switch (type) {
    case 'bold': {
      if (selectedText.startsWith('*') && selectedText.endsWith('*') && selectedText.length >= 2) {
        const unwrapped = selectedText.slice(1, -1);
        newText = text.substring(0, start) + unwrapped + text.substring(end);
        newStart = start;
        newEnd = start + unwrapped.length;
      } else {
        const wrapped = `*${selectedText}*`;
        newText = text.substring(0, start) + wrapped + text.substring(end);
        newStart = selectedText ? start : start + 1;
        newEnd = selectedText ? start + wrapped.length : start + 1;
      }
      break;
    }
    case 'italic': {
      if (selectedText.startsWith('_') && selectedText.endsWith('_') && selectedText.length >= 2) {
        const unwrapped = selectedText.slice(1, -1);
        newText = text.substring(0, start) + unwrapped + text.substring(end);
        newStart = start;
        newEnd = start + unwrapped.length;
      } else {
        const wrapped = `_${selectedText}_`;
        newText = text.substring(0, start) + wrapped + text.substring(end);
        newStart = selectedText ? start : start + 1;
        newEnd = selectedText ? start + wrapped.length : start + 1;
      }
      break;
    }
    case 'underline': {
      if (selectedText.startsWith('<u>') && selectedText.endsWith('</u>') && selectedText.length >= 7) {
        const unwrapped = selectedText.slice(3, -4);
        newText = text.substring(0, start) + unwrapped + text.substring(end);
        newStart = start;
        newEnd = start + unwrapped.length;
      } else {
        const wrapped = `<u>${selectedText}</u>`;
        newText = text.substring(0, start) + wrapped + text.substring(end);
        newStart = selectedText ? start : start + 3;
        newEnd = selectedText ? start + wrapped.length : start + 3;
      }
      break;
    }
    case 'strike': {
      if (selectedText.startsWith('~') && selectedText.endsWith('~') && selectedText.length >= 2) {
        const unwrapped = selectedText.slice(1, -1);
        newText = text.substring(0, start) + unwrapped + text.substring(end);
        newStart = start;
        newEnd = start + unwrapped.length;
      } else {
        const wrapped = `~${selectedText}~`;
        newText = text.substring(0, start) + wrapped + text.substring(end);
        newStart = selectedText ? start : start + 1;
        newEnd = selectedText ? start + wrapped.length : start + 1;
      }
      break;
    }
    case 'code': {
      if (selectedText.startsWith('`') && selectedText.endsWith('`') && selectedText.length >= 2) {
        const unwrapped = selectedText.slice(1, -1);
        newText = text.substring(0, start) + unwrapped + text.substring(end);
        newStart = start;
        newEnd = start + unwrapped.length;
      } else {
        const wrapped = `\`${selectedText}\``;
        newText = text.substring(0, start) + wrapped + text.substring(end);
        newStart = selectedText ? start : start + 1;
        newEnd = selectedText ? start + wrapped.length : start + 1;
      }
      break;
    }
    case 'numbered_list': {
      if (selectedText) {
        const lines = selectedText.split('\n');
        const formatted = lines.map((l, i) => `${i + 1}. ${l.replace(/^\d+\.\s*/, '')}`).join('\n');
        newText = text.substring(0, start) + formatted + text.substring(end);
        newStart = start;
        newEnd = start + formatted.length;
      } else {
        const lastNewline = text.lastIndexOf('\n', start - 1);
        const lineStart = lastNewline === -1 ? 0 : lastNewline + 1;
        newText = text.substring(0, lineStart) + '1. ' + text.substring(lineStart);
        newStart = start + 3;
        newEnd = start + 3;
      }
      break;
    }
    case 'bullet_list': {
      if (selectedText) {
        const lines = selectedText.split('\n');
        const formatted = lines.map((l) => `- ${l.replace(/^[-*•]\s*/, '')}`).join('\n');
        newText = text.substring(0, start) + formatted + text.substring(end);
        newStart = start;
        newEnd = start + formatted.length;
      } else {
        const lastNewline = text.lastIndexOf('\n', start - 1);
        const lineStart = lastNewline === -1 ? 0 : lastNewline + 1;
        newText = text.substring(0, lineStart) + '- ' + text.substring(lineStart);
        newStart = start + 2;
        newEnd = start + 2;
      }
      break;
    }
    case 'quote': {
      if (selectedText) {
        const lines = selectedText.split('\n');
        const formatted = lines.map((l) => `> ${l.replace(/^>\s*/, '')}`).join('\n');
        newText = text.substring(0, start) + formatted + text.substring(end);
        newStart = start;
        newEnd = start + formatted.length;
      } else {
        const lastNewline = text.lastIndexOf('\n', start - 1);
        const lineStart = lastNewline === -1 ? 0 : lastNewline + 1;
        newText = text.substring(0, lineStart) + '> ' + text.substring(lineStart);
        newStart = start + 2;
        newEnd = start + 2;
      }
      break;
    }
  }

  setInputText(newText);
  requestAnimationFrame(() => {
    textarea.focus();
    textarea.setSelectionRange(newStart, newEnd);
  });
}

