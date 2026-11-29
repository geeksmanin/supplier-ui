/**
 * Converts rich visual HTML representation to Geeksman ERP markdown.
 */
export function htmlToMarkdown(html: string): string {
  if (!html) return '';
  let md = html;

  // Protect HTML table blocks from being stripped or mangled
  const tableBlocks: string[] = [];
  md = md.replace(/<table[\s\S]*?<\/table>/gi, (match) => {
    tableBlocks.push(match);
    return `___TABLE_BLOCK_${tableBlocks.length - 1}___`;
  });

  // Replace temporary spacer divs or line breaks
  md = md.replace(/<div[^>]*>/g, '\n').replace(/<\/div>/g, '');
  md = md.replace(/<br\s*\/?>/g, '\n');

  // Convert color spans/font tags to custom color markdown syntax
  md = md.replace(/<font\s+color="([^"]+)">([\s\S]*?)<\/font>/g, '[color=$1]$2[/color]');
  md = md.replace(/<span\s+style="color:\s*([^;"]+);?">([\s\S]*?)<\/span>/g, '[color=$1]$2[/color]');

  // Convert rich element tags
  md = md.replace(/<strong>([\s\S]*?)<\/strong>/g, '*$1*');
  md = md.replace(/<b>([\s\S]*?)<\/b>/g, '*$1*');
  md = md.replace(/<em>([\s\S]*?)<\/em>/g, '_$1_');
  md = md.replace(/<i>([\s\S]*?)<\/i>/g, '_$1_');
  md = md.replace(/<del[^>]*>([\s\S]*?)<\/del>/g, '~$1~');
  md = md.replace(/<strike[^>]*>([\s\S]*?)<\/strike>/g, '~$1~');
  md = md.replace(/<code[^>]*>([\s\S]*?)<\/code>/g, '`$1`');

  // Remove other HTML tags (safety)
  md = md.replace(/<[^>]+>/g, '');

  // Decode standard XML entities
  md = md.replace(/&amp;/g, '&')
         .replace(/&lt;/g, '<')
         .replace(/&gt;/g, '>')
         .replace(/&quot;/g, '"')
         .replace(/&#039;/g, "'");

  // Restore preserved HTML table blocks
  tableBlocks.forEach((tbl, idx) => {
    md = md.replace(`___TABLE_BLOCK_${idx}___`, tbl);
  });

  return md;
}

/**
 * Converts Geeksman ERP markdown back into HTML for editable display.
 */
export function markdownToHtml(md: string): string {
  if (!md) return '';
  let html = md;
  
  // Protect HTML table blocks from newline-to-<br> replacement
  const tableBlocks: string[] = [];
  html = html.replace(/<table[\s\S]*?<\/table>/gi, (match) => {
    tableBlocks.push(match);
    return `___TABLE_BLOCK_${tableBlocks.length - 1}___`;
  });

  // Replace line breaks
  html = html.replace(/\n/g, '<br>');

  // Inline styling tags
  html = html.replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*([^*]+?)\*/g, '<strong>$1</strong>');
  html = html.replace(/_([^_]+?)_/g, '<em>$1</em>');
  html = html.replace(/~([^~]+?)~/g, '<strike>$1</strike>');
  html = html.replace(/`([^`\n]+?)`/g, '<code style="background: rgba(148,163,184,0.2); padding: 2px 5px; borderRadius: 4px; font-family: monospace;">$1</code>');
  html = html.replace(/\[color=([a-zA-Z]+|#[0-9a-fA-F]{3,6})\](.*?)\[\/color\]/g, '<span style="color: $1;">$2</span>');

  // Restore preserved HTML table blocks
  tableBlocks.forEach((tbl, idx) => {
    html = html.replace(`___TABLE_BLOCK_${idx}___`, tbl);
  });

  return html;
}

/**
 * Executes a visual format action on the active selection inside a contentEditable div.
 */
export function applyFormat(action: 'bold' | 'italic' | 'strike' | 'code' | 'color' | 'clear', editorElement: HTMLElement | null, updateCallback: (markdown: string) => void) {
  if (!editorElement) return;
  const initialHTML = editorElement.innerHTML;
  const scrollTop = editorElement.scrollTop;
  const scrollLeft = editorElement.scrollLeft;

  editorElement.focus();

  let selection = window.getSelection();
  let range: Range | null = null;

  if (selection && selection.rangeCount > 0 && editorElement.contains(selection.anchorNode)) {
    range = selection.getRangeAt(0);
  } else {
    // If no active range inside editor, create one at the end of editorElement
    range = document.createRange();
    range.selectNodeContents(editorElement);
    range.collapse(false);
    selection?.removeAllRanges();
    selection?.addRange(range);
  }

  const isCollapsed = !range || range.collapsed;

  if (action === 'bold') {
    if (isCollapsed) {
      const el = document.createElement('strong');
      el.textContent = 'bold';
      range.insertNode(el);
      const newRange = document.createRange();
      newRange.selectNodeContents(el);
      selection?.removeAllRanges();
      selection?.addRange(newRange);
    } else {
      const el = document.createElement('strong');
      try {
        range.surroundContents(el);
      } catch {
        el.appendChild(range.extractContents());
        range.insertNode(el);
      }
    }
  } else if (action === 'italic') {
    if (isCollapsed) {
      const el = document.createElement('em');
      el.textContent = 'italic';
      range.insertNode(el);
      const newRange = document.createRange();
      newRange.selectNodeContents(el);
      selection?.removeAllRanges();
      selection?.addRange(newRange);
    } else {
      const el = document.createElement('em');
      try {
        range.surroundContents(el);
      } catch {
        el.appendChild(range.extractContents());
        range.insertNode(el);
      }
    }
  } else if (action === 'strike') {
    if (isCollapsed) {
      const el = document.createElement('strike');
      el.textContent = 'strike';
      range.insertNode(el);
      const newRange = document.createRange();
      newRange.selectNodeContents(el);
      selection?.removeAllRanges();
      selection?.addRange(newRange);
    } else {
      const el = document.createElement('strike');
      try {
        range.surroundContents(el);
      } catch {
        el.appendChild(range.extractContents());
        range.insertNode(el);
      }
    }
  } else if (action === 'color') {
    if (isCollapsed) {
      const el = document.createElement('font');
      el.setAttribute('color', 'red');
      el.textContent = 'red text';
      range.insertNode(el);
      const newRange = document.createRange();
      newRange.selectNodeContents(el);
      selection?.removeAllRanges();
      selection?.addRange(newRange);
    } else {
      if (range) {
        const parent = range.commonAncestorContainer;
        const parentElement = parent.nodeType === Node.ELEMENT_NODE ? (parent as HTMLElement) : parent.parentElement;
        let activeColorElement = parentElement?.closest('span[style*="color"]') || parentElement?.closest('font[color]');
        
        if (activeColorElement) {
          const textNode = document.createTextNode(activeColorElement.textContent || '');
          activeColorElement.parentNode?.replaceChild(textNode, activeColorElement);
          const newRange = document.createRange();
          newRange.selectNodeContents(textNode);
          selection?.removeAllRanges();
          selection?.addRange(newRange);
        } else {
          const el = document.createElement('span');
          el.style.color = 'red';
          try {
            range.surroundContents(el);
          } catch {
            el.appendChild(range.extractContents());
            range.insertNode(el);
          }
        }
      }
    }
  } else if (action === 'clear') {
    if (range && !isCollapsed) {
      const text = document.createTextNode(range.toString());
      range.deleteContents();
      range.insertNode(text);
    }
  } else if (action === 'code') {
    if (range) {
      const parent = range.commonAncestorContainer;
      const parentElement = parent.nodeType === Node.ELEMENT_NODE ? (parent as HTMLElement) : parent.parentElement;
      let activeCodeElement = parentElement?.closest('code');
      
      if (activeCodeElement) {
        const textNode = document.createTextNode(activeCodeElement.textContent || '');
        activeCodeElement.parentNode?.replaceChild(textNode, activeCodeElement);
        const newRange = document.createRange();
        newRange.selectNodeContents(textNode);
        selection?.removeAllRanges();
        selection?.addRange(newRange);
      } else {
        const codeElement = document.createElement('code');
        codeElement.setAttribute('style', 'background: rgba(148, 163, 184, 0.2); padding: 2px 5px; borderRadius: 4px; font-family: monospace;');
        
        if (isCollapsed) {
          codeElement.textContent = 'code';
          range.insertNode(codeElement);
          const newRange = document.createRange();
          newRange.selectNodeContents(codeElement);
          selection?.removeAllRanges();
          selection?.addRange(newRange);
        } else {
          try {
            range.surroundContents(codeElement);
          } catch {
            codeElement.textContent = range.toString();
            range.deleteContents();
            range.insertNode(codeElement);
          }
          const newRange = document.createRange();
          newRange.selectNodeContents(codeElement);
          selection?.removeAllRanges();
          selection?.addRange(newRange);
        }
      }
    }
  }

  // Ensure selection is collapsed to the end of the selection so the typing pointer stays there
  const finalSelection = window.getSelection();
  if (finalSelection && finalSelection.rangeCount > 0) {
    const finalRange = finalSelection.getRangeAt(0);
    finalRange.collapse(false);
    finalSelection.removeAllRanges();
    finalSelection.addRange(finalRange);
  }

  // Restore scroll positions
  if (editorElement) {
    editorElement.scrollTop = scrollTop;
    editorElement.scrollLeft = scrollLeft;
  }

  let selectionText = '';
  try {
    const sel = window.getSelection();
    if (sel) selectionText = sel.toString();
  } catch (e) {}

  if (editorElement) {
    const markdown = htmlToMarkdown(editorElement.innerHTML);
    const hasHTMLChanged = editorElement.innerHTML !== initialHTML;
    
    // If HTML modified (unwrap/insert occurred) or text is highlighted, sync markdown state
    if (hasHTMLChanged || selectionText.length > 0 || action === 'clear') {
      updateCallback(markdown);
    }
  }
}
