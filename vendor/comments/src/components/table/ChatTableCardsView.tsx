import React from 'react';
import { TableData } from '../../types/table';

export interface ColumnColorTheme {
  bg: string;
  border: string;
  labelColor: string;
  valueColor: string;
}

export function getColumnColorTheme(colId: string, colHeader: string, isDark: boolean): ColumnColorTheme {
  const text = (colId + ' ' + colHeader).toLowerCase();

  // Quantity / Count / Packed (Emerald Green)
  if (text.includes('qty') || text.includes('quantity') || text.includes('count') || text.includes('pcs') || text.includes('packed')) {
    return isDark
      ? { bg: 'rgba(16, 185, 129, 0.18)', border: 'rgba(16, 185, 129, 0.4)', labelColor: '#6ee7b7', valueColor: '#a7f3d0' }
      : { bg: '#ecfdf5', border: '#a7f3d0', labelColor: '#047857', valueColor: '#065f46' };
  }

  // Rate / Price (Sapphire Blue)
  if (text.includes('rate') || text.includes('price') || text.includes('mrp')) {
    return isDark
      ? { bg: 'rgba(59, 130, 246, 0.18)', border: 'rgba(59, 130, 246, 0.4)', labelColor: '#93c5fd', valueColor: '#bfdbfe' }
      : { bg: '#eff6ff', border: '#bfdbfe', labelColor: '#1d4ed8', valueColor: '#1e40af' };
  }

  // Amount / Total / Net (Warm Amber / Gold)
  if (text.includes('amount') || text.includes('total') || text.includes('net') || text.includes('taxable')) {
    return isDark
      ? { bg: 'rgba(245, 158, 11, 0.2)', border: 'rgba(245, 158, 11, 0.45)', labelColor: '#fcd34d', valueColor: '#fef08a' }
      : { bg: '#fffbeb', border: '#fde68a', labelColor: '#b45309', valueColor: '#92400e' };
  }

  // Unit / UOM / Pack (Purple)
  if (text.includes('unit') || text.includes('uom') || text.includes('pack')) {
    return isDark
      ? { bg: 'rgba(139, 92, 246, 0.18)', border: 'rgba(139, 92, 246, 0.4)', labelColor: '#c4b5fd', valueColor: '#ddd6fe' }
      : { bg: '#f5f3ff', border: '#ddd6fe', labelColor: '#6d28d9', valueColor: '#5b21b6' };
  }

  // Default / Property (Slate)
  return isDark
    ? { bg: 'rgba(255, 255, 255, 0.08)', border: 'rgba(255, 255, 255, 0.2)', labelColor: '#94a3b8', valueColor: '#f1f5f9' }
    : { bg: '#f8fafc', border: '#e2e8f0', labelColor: '#64748b', valueColor: '#1e293b' };
}

export interface ChatTableCardsViewProps {
  data: TableData;
  isDark: boolean;
  borderColor: string;
}

export const ChatTableCardsView: React.FC<ChatTableCardsViewProps> = ({ data, isDark, borderColor }) => {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      padding: '8px',
      background: isDark ? '#0f172a' : '#f8fafc',
      maxHeight: '380px',
      maxWidth: '100%',
      minWidth: 0,
      overflowY: 'auto',
      overflowX: 'auto',
      boxSizing: 'border-box',
      WebkitOverflowScrolling: 'touch',
    }}>
      {data.rows.map((row, rIdx) => {
        const firstCol = data.columns[0];
        const primaryTitle = row.cells ? row.cells[firstCol.id] || `Item ${rIdx + 1}` : `Item ${rIdx + 1}`;
        const otherCols = data.columns.slice(1);

        return (
          <div
            key={row.id || rIdx}
            style={{
              background: isDark ? '#1e293b' : '#ffffff',
              border: `1px solid ${borderColor}`,
              borderRadius: '10px',
              padding: '9px 11px',
              boxShadow: isDark ? '0 2px 4px rgba(0,0,0,0.2)' : '0 1px 3px rgba(0,0,0,0.04)',
              display: 'flex',
              flexDirection: 'column',
              gap: '7px',
            }}
          >
            {/* Header: S.No badge & Primary Item Name */}
            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '8px',
            }}>
              <span style={{
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                backgroundColor: isDark ? 'rgba(59, 130, 246, 0.25)' : '#eff6ff',
                border: isDark ? '1px solid #3b82f6' : '1px solid #bfdbfe',
                color: isDark ? '#93c5fd' : '#2563eb',
                fontSize: '0.65rem',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                marginTop: '1px',
              }}>
                {rIdx + 1}
              </span>
              <div style={{
                fontWeight: 700,
                fontSize: '0.8rem',
                color: isDark ? '#f8fafc' : '#0f172a',
                lineHeight: 1.35,
                flex: 1,
              }}>
                {primaryTitle}
              </div>
            </div>

            {/* Stacks horizontal columns into a color-coded attribute grid */}
            {otherCols.length > 0 && (
              <div style={{
                display: 'grid',
                gridTemplateColumns: otherCols.length === 2 ? '1fr 1fr' : 'repeat(auto-fit, minmax(75px, 1fr))',
                gap: '6px',
                paddingTop: '2px',
                maxWidth: '100%',
                minWidth: 0,
              }}>
                {otherCols.map((col) => {
                  const val = row.cells ? row.cells[col.id] || '' : '';
                  if (!val && val !== '0') return null;
                  const theme = getColumnColorTheme(col.id, col.header, isDark);
                  const isPackedCol = col.id.includes('packed') || col.header.toLowerCase().includes('packed');

                  return (
                    <div
                      key={col.id}
                      style={{
                        backgroundColor: theme.bg,
                        border: `1.5px solid ${theme.border}`,
                        borderRadius: '8px',
                        padding: '5px 8px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '2px',
                        minWidth: 0,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '4px' }}>
                        <span style={{
                          fontSize: '0.6rem',
                          fontWeight: 800,
                          color: theme.labelColor,
                          textTransform: 'uppercase',
                          letterSpacing: '0.04em',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}>
                          {col.header}
                        </span>
                        {isPackedCol && (
                          <span style={{
                            fontSize: '0.55rem',
                            fontWeight: 800,
                            padding: '1px 4px',
                            borderRadius: '4px',
                            backgroundColor: Number(val) > 0 ? '#10b981' : '#94a3b8',
                            color: '#ffffff',
                          }}>
                            {Number(val) > 0 ? '✓' : 'Pending'}
                          </span>
                        )}
                      </div>
                      <span style={{
                        fontSize: '0.8rem',
                        fontWeight: 900,
                        color: theme.valueColor,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}>
                        {val}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}

      {data.totalRow && (
        <div style={{
          background: isDark ? '#1e293b' : '#f8fafc',
          border: `1.5px solid ${isDark ? '#3b82f6' : '#cbd5e1'}`,
          borderRadius: '10px',
          padding: '9px 11px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
        }}>
          <div style={{
            fontSize: '0.7rem',
            fontWeight: 800,
            color: isDark ? '#93c5fd' : '#1e293b',
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            marginBottom: '6px',
          }}>
            {data.totalRow[data.columns[0]?.id] || 'Total / Summary'}
          </div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(75px, 1fr))',
            gap: '5px',
            maxWidth: '100%',
            minWidth: 0,
          }}>
            {data.columns.slice(1).map((col) => {
              const val = data.totalRow![col.id];
              if (!val && val !== '0') return null;
              const theme = getColumnColorTheme(col.id, col.header, isDark);
              return (
                <div
                  key={col.id}
                  style={{
                    backgroundColor: theme.bg,
                    border: `1.5px solid ${theme.border}`,
                    borderRadius: '6px',
                    padding: '3px 6px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1px',
                  }}
                >
                  <span style={{ fontSize: '0.58rem', fontWeight: 700, color: theme.labelColor, textTransform: 'uppercase' }}>
                    {col.header}
                  </span>
                  <span style={{ fontSize: '0.76rem', fontWeight: 900, color: theme.valueColor }}>
                    {val}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
