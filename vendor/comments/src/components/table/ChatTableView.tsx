import React, { useState } from 'react';
import { Copy, Check, LayoutList, Table as TableIcon } from 'lucide-react';
import { TableData } from '../../types/table';
import { ChatTableCardsView } from './ChatTableCardsView';

export interface ChatTableViewProps {
  data: TableData;
  isSelf?: boolean;
  theme?: 'default' | 'whatsapp';
}

export const ChatTableView: React.FC<ChatTableViewProps> = ({ data, isSelf = false, theme = 'default' }) => {
  const [copied, setCopied] = useState(false);
  // Default to 'cards' (stacked color-coded layout) on mobile/chat view
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('cards');

  if (!data || !data.columns || data.columns.length === 0) {
    return null;
  }

  const isDark = isSelf && theme !== 'whatsapp';
  const isWA = theme === 'whatsapp';

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      // Export as tab-separated values (TSV) for spreadsheet paste
      const headerLine = data.columns.map((c) => c.header).join('\t');
      const rowsLines = data.rows.map((r) =>
        data.columns.map((c) => r.cells[c.id] || '').join('\t')
      );
      const text = [headerLine, ...rowsLines].join('\n');
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.warn('Failed to copy table:', err);
    }
  };

  // 100% solid, opaque backgrounds to prevent ghost text overlap when columns scroll underneath
  const borderColor = isDark ? 'rgba(255, 255, 255, 0.25)' : isWA ? '#bbf7d0' : '#e2e8f0';
  const headerBg = isDark ? '#1e293b' : isWA ? (isSelf ? '#dcfce7' : '#f0fdf4') : '#f1f5f9';
  const headerTextColor = isDark ? '#f8fafc' : isWA ? '#008069' : '#334155';
  const evenRowBg = isDark ? '#0f172a' : '#ffffff';
  const oddRowBg = isDark ? '#1e293b' : isWA ? '#fbfdfb' : '#f8fafc';
  const containerBg = isDark ? '#0f172a' : '#ffffff';
  const stickyShadow = isDark
    ? '3px 0 6px -1px rgba(0, 0, 0, 0.45)'
    : '3px 0 6px -1px rgba(0, 0, 0, 0.1)';

  return (
    <div style={{
      margin: '0.45rem 0',
      width: '100%',
      maxWidth: '100%',
      minWidth: 0,
      boxSizing: 'border-box',
      position: 'relative',
      borderRadius: '8px',
      overflow: 'hidden',
      border: `1px solid ${borderColor}`,
      background: containerBg,
    }}>
      {/* Table Top Bar (Caption, View Toggle & Copy) */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '5px 8px',
        background: headerBg,
        borderBottom: `1px solid ${borderColor}`,
        fontSize: '0.72rem',
        fontWeight: 600,
        gap: '6px',
      }}>
        <span style={{ opacity: 0.9, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {data.caption || 'Table'} ({data.rows.length} {data.rows.length === 1 ? 'row' : 'rows'})
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
          {/* Mobile view toggle: Table vs Stacked Cards */}
          <button
            type="button"
            onClick={() => setViewMode((prev) => (prev === 'table' ? 'cards' : 'table'))}
            title={viewMode === 'table' ? 'Switch to Stacked View' : 'Switch to Table View'}
            style={{
              background: isDark ? 'rgba(255, 255, 255, 0.15)' : '#e2e8f0',
              border: 'none',
              cursor: 'pointer',
              padding: '2px 7px',
              borderRadius: '4px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '0.65rem',
              fontWeight: 700,
              color: isDark ? '#ffffff' : '#334155',
            }}
          >
            {viewMode === 'table' ? <LayoutList size={11} /> : <TableIcon size={11} />}
            <span>{viewMode === 'table' ? 'Stacked' : 'Table'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            title="Copy table to clipboard"
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              padding: '2px 6px',
              borderRadius: '4px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '0.68rem',
              color: 'inherit',
              opacity: 0.85,
            }}
          >
            {copied ? <Check size={11} style={{ color: '#10b981' }} /> : <Copy size={11} />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>

      {viewMode === 'cards' ? (
        <ChatTableCardsView data={data} isDark={isDark} borderColor={borderColor} />
      ) : (
        /* Horizontal Scrollable Table Container with Solid Sticky Cells */
        <div style={{
          overflowX: 'auto',
          WebkitOverflowScrolling: 'touch',
          maxWidth: '100%',
          width: 'fit-content',
        }}>
          <table style={{
            width: 'auto',
            minWidth: `${Math.max(220, data.columns.length * 75)}px`,
            borderCollapse: 'separate',
            borderSpacing: 0,
            fontSize: '0.78rem',
            lineHeight: 1.35,
          }}>
            <thead>
              <tr style={{ background: headerBg }}>
                {data.columns.map((col, idx) => {
                  const isSticky = idx === 0;
                  return (
                    <th
                      key={col.id}
                      style={{
                        padding: '6px 10px',
                        fontWeight: 700,
                        textAlign: 'left',
                        width: col.width || 'auto',
                        borderBottom: `1px solid ${borderColor}`,
                        borderRight: isSticky ? `1px solid ${borderColor}` : (idx < data.columns.length - 1 ? `1px solid ${borderColor}` : undefined),
                        whiteSpace: isSticky ? 'normal' : 'nowrap',
                        position: isSticky ? 'sticky' : undefined,
                        left: isSticky ? 0 : undefined,
                        background: headerBg,
                        zIndex: isSticky ? 3 : 1,
                        boxShadow: isSticky ? stickyShadow : undefined,
                        minWidth: isSticky ? '100px' : '65px',
                        maxWidth: isSticky ? '200px' : undefined,
                      }}
                    >
                      {col.header}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {data.rows.map((row, rIdx) => {
                const isOdd = rIdx % 2 === 1;
                const rowBg = isOdd ? oddRowBg : evenRowBg;

                return (
                  <tr key={row.id || rIdx} style={{ background: rowBg }}>
                    {data.columns.map((col, cIdx) => {
                      const isSticky = cIdx === 0;
                      const val = row.cells ? row.cells[col.id] || '' : '';
                      return (
                        <td
                          key={col.id}
                          style={{
                            padding: '6px 10px',
                            textAlign: 'left',
                            borderBottom: rIdx < data.rows.length - 1 ? `1px solid ${borderColor}` : undefined,
                            borderRight: isSticky ? `1px solid ${borderColor}` : (cIdx < data.columns.length - 1 ? `1px solid ${borderColor}` : undefined),
                            position: isSticky ? 'sticky' : undefined,
                            left: isSticky ? 0 : undefined,
                            background: rowBg, // 100% solid row background prevents ghost text bleedthrough
                            zIndex: isSticky ? 2 : 1,
                            boxShadow: isSticky ? stickyShadow : undefined,
                            whiteSpace: isSticky ? 'normal' : 'nowrap',
                            wordBreak: isSticky ? 'break-word' : undefined,
                            minWidth: isSticky ? '100px' : '65px',
                            maxWidth: isSticky ? '200px' : undefined,
                          }}
                        >
                          {val}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
            {data.totalRow && (
              <tfoot>
                <tr style={{
                  background: headerBg,
                  fontWeight: 700,
                  borderTop: `2px solid ${borderColor}`,
                }}>
                  {data.columns.map((col, cIdx) => {
                    const isSticky = cIdx === 0;
                    const totalVal = data.totalRow ? data.totalRow[col.id] || '' : '';
                    return (
                      <td
                        key={col.id}
                        style={{
                          padding: '6px 10px',
                          textAlign: 'left',
                          position: isSticky ? 'sticky' : undefined,
                          left: isSticky ? 0 : undefined,
                          background: headerBg,
                          zIndex: isSticky ? 2 : 1,
                          boxShadow: isSticky ? stickyShadow : undefined,
                          borderRight: isSticky ? `1px solid ${borderColor}` : undefined,
                          borderTop: `2px solid ${borderColor}`,
                        }}
                      >
                        {totalVal}
                      </td>
                    );
                  })}
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      )}
    </div>
  );
};
