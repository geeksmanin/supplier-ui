import { TableData, TableColumn, TableRow, TableBlock } from '../types/table';

/**
 * Serializes a structured TableData object into standardized HTML markup.
 */
export function tableDataToHtml(data: TableData): string {
  if (!data || !data.columns || data.columns.length === 0) return '';

  let html = '<table class="chat-table" style="width: 100%; border-collapse: collapse; margin: 0.5rem 0; font-size: 0.82rem; text-align: left;">';
  
  if (data.caption) {
    html += `<caption style="font-weight: 700; margin-bottom: 0.35rem; text-align: left; font-size: 0.85rem; color: #1e293b;">${escapeHtml(data.caption)}</caption>`;
  }

  // Table Header
  html += '<thead><tr style="background: rgba(148, 163, 184, 0.15); border-bottom: 2px solid rgba(148, 163, 184, 0.3);">';
  data.columns.forEach((col) => {
    const widthStyle = col.width ? `width: ${col.width};` : '';
    const alignStyle = col.align ? `text-align: ${col.align};` : 'text-align: left;';
    const typeAttr = col.type ? ` data-type="${col.type}"` : '';
    html += `<th data-col-id="${col.id}"${typeAttr} style="padding: 6px 10px; font-weight: 700; color: #334155; ${widthStyle} ${alignStyle}">${escapeHtml(col.header || '')}</th>`;
  });
  html += '</tr></thead>';

  // Table Body
  html += '<tbody>';
  (data.rows || []).forEach((row, idx) => {
    const bg = idx % 2 === 1 ? 'background: rgba(241, 245, 249, 0.5);' : '';
    html += `<tr data-row-id="${row.id}" style="border-bottom: 1px solid rgba(226, 232, 240, 0.8); ${bg}">`;
    data.columns.forEach((col) => {
      const alignStyle = col.align ? `text-align: ${col.align};` : 'text-align: left;';
      const cellVal = (row.cells && row.cells[col.id] !== undefined) ? String(row.cells[col.id]) : '';
      html += `<td data-col-id="${col.id}" style="padding: 6px 10px; vertical-align: middle; color: #1e293b; ${alignStyle}">${escapeHtml(cellVal)}</td>`;
    });
    html += '</tr>';
  });
  html += '</tbody>';

  // Total row if present
  if (data.totalRow) {
    html += '<tfoot><tr style="font-weight: 700; border-top: 2px solid rgba(148, 163, 184, 0.4); background: rgba(148, 163, 184, 0.1);">';
    data.columns.forEach((col) => {
      const alignStyle = col.align ? `text-align: ${col.align};` : 'text-align: left;';
      const totalVal = data.totalRow![col.id] !== undefined ? String(data.totalRow![col.id]) : '';
      html += `<td style="padding: 6px 10px; ${alignStyle}">${escapeHtml(totalVal)}</td>`;
    });
    html += '</tr></tfoot>';
  }

  html += '</table>';
  return html;
}

/**
 * Checks if a string contains an HTML table.
 */
export function isTableContent(content: string | null | undefined): boolean {
  if (!content) return false;
  return /<table[\s\S]*?>[\s\S]*?<\/table>/i.test(content);
}

/**
 * Parses an HTML table string into a structured TableData object.
 */
export function htmlToTableData(html: string): TableData | null {
  if (!html || !isTableContent(html)) return null;

  try {
    let tableHtml = html;
    const match = html.match(/<table[\s\S]*?>([\s\S]*?)<\/table>/i);
    if (match) {
      tableHtml = match[0];
    }

    if (typeof window !== 'undefined' && window.DOMParser) {
      const parser = new DOMParser();
      const doc = parser.parseFromString(tableHtml, 'text/html');
      const tableEl = doc.querySelector('table');
      if (!tableEl) return null;

      const columns: TableColumn[] = [];
      const rows: TableRow[] = [];

      // Extract caption
      const captionEl = tableEl.querySelector('caption');
      const caption = captionEl ? captionEl.textContent?.trim() : undefined;

      // Extract headers
      let headerTr: Element | null = null;
      const thElements = tableEl.querySelectorAll('thead th');
      if (thElements.length > 0) {
        thElements.forEach((th, idx) => {
          const id = th.getAttribute('data-col-id') || `col_${idx}`;
          const header = th.textContent?.trim() || '';
          const style = th.getAttribute('style') || '';
          const widthMatch = style.match(/width:\s*([^;]+)/i);
          const width = widthMatch ? widthMatch[1].trim() : undefined;
          
          let align: 'left' | 'center' | 'right' | undefined;
          const alignMatch = style.match(/text-align:\s*(left|center|right)/i);
          if (alignMatch) {
            align = alignMatch[1].toLowerCase() as any;
          }
          const type = (th.getAttribute('data-type') as any) || undefined;

          columns.push({ id, header, width, align, type });
        });
      } else {
        // Fallback: look at first row tr th or td (common in Excel/Google Sheets copy)
        headerTr = tableEl.querySelector('tr');
        if (headerTr) {
          const cells = headerTr.querySelectorAll('th, td');
          cells.forEach((c, idx) => {
            columns.push({
              id: `col_${idx}`,
              header: c.textContent?.trim() || `Col ${idx + 1}`,
              align: 'left'
            });
          });
        }
      }

      if (columns.length === 0) return null;

      // Extract rows
      const allTrs = Array.from(tableEl.querySelectorAll('tr'));
      
      allTrs.forEach((tr, rIdx) => {
        // Skip header tr if present
        if (headerTr && tr === headerTr) return;
        if (tr.parentElement?.tagName.toLowerCase() === 'thead') return;
        if (tr.parentElement?.tagName.toLowerCase() === 'tfoot' || tr.closest('tfoot')) return;

        const rowId = tr.getAttribute('data-row-id') || `row_${rIdx}_${Date.now()}`;
        const cells: Record<string, string> = {};
        const tdList = tr.querySelectorAll('td, th');

        let hasContent = false;
        columns.forEach((col, cIdx) => {
          const td = tdList[cIdx];
          const text = td ? (td.textContent?.trim() || '') : '';
          cells[col.id] = text;
          if (text) hasContent = true;
        });

        // Only add rows that have at least some content
        if (hasContent) {
          rows.push({ id: rowId, cells });
        }
      });

      // Extract footer / total row
      let totalRow: Record<string, string> | undefined;
      const tfootTr = tableEl.querySelector('tfoot tr');
      if (tfootTr) {
        totalRow = {};
        const tdList = tfootTr.querySelectorAll('td, th');
        columns.forEach((col, cIdx) => {
          const td = tdList[cIdx];
          totalRow![col.id] = td ? (td.textContent?.trim() || '') : '';
        });
      }

      // Auto-detect numeric column alignments if not explicitly specified
      if (rows.length > 0) {
        columns.forEach((col) => {
          if (!col.align || col.align === 'left') {
            const isNumeric = rows.every((r) => {
              const val = r.cells[col.id];
              return !val || /^[+-]?[\d,]+(\.\d+)?%?$/.test(val.trim());
            });
            if (isNumeric) {
              col.align = 'right';
            }
          }
        });
      }

      return { columns, rows, caption, totalRow };
    }
  } catch (err) {
    console.error('Failed to parse table HTML:', err);
  }

  return null;
}

/**
 * Splits message text into blocks of plain text and parsed TableData.
 */
export function parseMessageBlocks(content: string | null | undefined): TableBlock[] {
  if (!content) return [];
  if (!isTableContent(content)) {
    return [{ type: 'text', content }];
  }

  const blocks: TableBlock[] = [];
  const tableRegex = /<table[\s\S]*?<\/table>/gi;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tableRegex.exec(content)) !== null) {
    const preText = content.substring(lastIndex, match.index).trim();
    if (preText) {
      blocks.push({ type: 'text', content: preText });
    }

    const tableHtml = match[0];
    const tableData = htmlToTableData(tableHtml);
    if (tableData) {
      blocks.push({ type: 'table', tableData, content: tableHtml });
    } else {
      blocks.push({ type: 'text', content: tableHtml });
    }

    lastIndex = match.index + tableHtml.length;
  }

  const postText = content.substring(lastIndex).trim();
  if (postText) {
    blocks.push({ type: 'text', content: postText });
  }

  return blocks;
}

/**
 * Replaces or updates the table block in a message content string, preserving preceding and trailing text.
 */
export function replaceTableInContent(originalContent: string, newTableData: TableData): string {
  const newTableHtml = tableDataToHtml(newTableData);
  if (!isTableContent(originalContent)) {
    return originalContent ? `${originalContent}\n\n${newTableHtml}` : newTableHtml;
  }
  return originalContent.replace(/<table[\s\S]*?<\/table>/i, newTableHtml);
}

/**
 * Parses tab-separated values (TSV) copied from spreadsheet software (Excel, Google Sheets).
 */
export function parseTsvToTableData(tsv: string): TableData | null {
  if (!tsv) return null;
  const lines = tsv.trim().split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return null;

  // Split each line by tab
  const matrix = lines.map((line) => line.split('\t').map((c) => c.trim()));
  const maxCols = Math.max(...matrix.map((r) => r.length));
  
  // Single column is treated as normal multiline text, not a table
  if (maxCols < 2) return null;

  // Ensure at least 50% of lines have tabs to avoid false positives on random text with a tab
  const tabLinesCount = lines.filter((l) => l.includes('\t')).length;
  if (tabLinesCount < lines.length * 0.5) return null;

  // Header row detection: If first row has labels or text
  const firstRow = matrix[0];
  const columns: TableColumn[] = [];

  for (let c = 0; c < maxCols; c++) {
    const headerText = firstRow[c] || `Col ${c + 1}`;
    columns.push({
      id: `col_${c}`,
      header: headerText,
      align: 'left',
    });
  }

  const dataRows = matrix.slice(1);
  const rows: TableRow[] = dataRows.map((r, rIdx) => {
    const cells: Record<string, string> = {};
    columns.forEach((col, cIdx) => {
      cells[col.id] = r[cIdx] || '';
    });
    return {
      id: `row_${rIdx}_${Date.now()}`,
      cells,
    };
  });

  // Infer numeric alignment
  columns.forEach((col) => {
    const hasData = rows.some((r) => r.cells[col.id]?.length > 0);
    if (hasData) {
      const isNumeric = rows.every((r) => {
        const val = r.cells[col.id];
        return !val || /^[+-]?[\d,]+(\.\d+)?%?$/.test(val.trim());
      });
      if (isNumeric) col.align = 'right';
    }
  });

  return {
    columns,
    rows,
    caption: 'Pasted Table',
  };
}

/**
 * Parses markdown pipe tables (| col1 | col2 |).
 */
export function parseMarkdownTableToTableData(text: string): TableData | null {
  if (!text) return null;
  const lines = text.trim().split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.length < 3) return null;

  // Check delimiter line (|---|---|)
  const isDelimiter = (l: string) => /^\|?\s*:?-+:?\s*(\|?\s*:?-+:?\s*)+\|?$/.test(l);
  if (!lines[0].includes('|') || !isDelimiter(lines[1])) return null;

  const splitRow = (l: string) => l.replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());

  const headers = splitRow(lines[0]);
  const alignTokens = splitRow(lines[1]);
  if (headers.length < 2) return null;

  const columns: TableColumn[] = headers.map((h, idx) => {
    const token = alignTokens[idx] || '';
    let align: 'left' | 'center' | 'right' = 'left';
    if (token.startsWith(':') && token.endsWith(':')) align = 'center';
    else if (token.endsWith(':')) align = 'right';

    return { id: `col_${idx}`, header: h || `Col ${idx + 1}`, align };
  });

  const rows: TableRow[] = lines.slice(2).map((l, rIdx) => {
    const rowCells = splitRow(l);
    const cells: Record<string, string> = {};
    columns.forEach((c, cIdx) => {
      cells[c.id] = rowCells[cIdx] || '';
    });
    return { id: `row_${rIdx}_${Date.now()}`, cells };
  });

  return { columns, rows, caption: 'Pasted Table' };
}

/**
 * Detects whether clipboard DataTransfer contains a structured table (HTML, TSV, or Markdown).
 * Returns parsed TableData if a valid table is detected, or null if normal text.
 */
export function detectAndParseClipboardTable(clipboardData: DataTransfer): TableData | null {
  // 1. Check HTML format first (Excel, Google Sheets, LibreOffice, web pages)
  try {
    const html = clipboardData.getData('text/html');
    if (html && isTableContent(html)) {
      const tableData = htmlToTableData(html);
      if (tableData && tableData.columns.length >= 2 && tableData.rows.length >= 1) {
        return tableData;
      }
    }
  } catch (e) {
    // Ignore HTML parse failure and fallback to plain text
  }

  // 2. Check plain text format
  const plainText = clipboardData.getData('text/plain');
  if (!plainText) return null;

  // 2a. Check TSV (Excel/Sheets plain text cells)
  const tsvTable = parseTsvToTableData(plainText);
  if (tsvTable && tsvTable.columns.length >= 2 && tsvTable.rows.length >= 1) {
    return tsvTable;
  }

  // 2b. Check Markdown table
  const mdTable = parseMarkdownTableToTableData(plainText);
  if (mdTable && mdTable.columns.length >= 2 && mdTable.rows.length >= 1) {
    return mdTable;
  }

  return null;
}

function escapeHtml(str: string): string {
  return (str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

