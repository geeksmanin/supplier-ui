import React, { useState } from 'react';
import { Plus, Trash2, Send, X, Settings2, ArrowRight } from 'lucide-react';
import { TableData, TableColumn, TableRow } from '../../types/table';

export interface ChatTableEditorProps {
  initialData: TableData;
  mode?: 'recompose' | 'composer';
  onSend?: (updatedData: TableData) => void;
  onCancel?: () => void;
  onChange?: (updatedData: TableData) => void;
  onRemove?: () => void;
  isSelf?: boolean;
  theme?: 'default' | 'whatsapp';
}

export const ChatTableEditor: React.FC<ChatTableEditorProps> = ({
  initialData,
  mode = 'recompose',
  onSend,
  onCancel,
  onChange,
  onRemove,
  isSelf = false,
  theme = 'default',
}) => {
  const [data, setData] = useState<TableData>(() => ({
    columns: initialData.columns.map((c) => ({ ...c })),
    rows: initialData.rows.map((r) => ({ ...r, cells: { ...r.cells } })),
    caption: initialData.caption,
    totalRow: initialData.totalRow ? { ...initialData.totalRow } : undefined,
  }));

  const [activeColSettings, setActiveColSettings] = useState<string | null>(null);

  const updateData = (newData: TableData) => {
    setData(newData);
    if (onChange) {
      onChange(newData);
    }
  };

  // Cell change
  const handleCellChange = (rowId: string, colId: string, value: string) => {
    const updatedRows = data.rows.map((r) => {
      if (r.id === rowId) {
        return { ...r, cells: { ...r.cells, [colId]: value } };
      }
      return r;
    });
    updateData({ ...data, rows: updatedRows });
  };

  // Add row
  const handleAddRow = () => {
    const newRowId = `row_${Date.now()}`;
    const emptyCells: Record<string, string> = {};
    data.columns.forEach((c) => {
      emptyCells[c.id] = '';
    });
    const updatedRows = [...data.rows, { id: newRowId, cells: emptyCells }];
    updateData({ ...data, rows: updatedRows });
  };

  // Delete row
  const handleDeleteRow = (rowId: string) => {
    if (data.rows.length <= 1) {
      // Keep at least 1 row with empty values
      const updatedRows = [{ id: `row_${Date.now()}`, cells: {} }];
      updateData({ ...data, rows: updatedRows });
      return;
    }
    const updatedRows = data.rows.filter((r) => r.id !== rowId);
    updateData({ ...data, rows: updatedRows });
  };

  // Add column
  const handleAddColumn = () => {
    const colNum = data.columns.length + 1;
    const newColId = `col_${Date.now()}`;
    const newCol: TableColumn = {
      id: newColId,
      header: `Col ${colNum}`,
      width: 'auto',
      align: 'left',
    };
    const updatedColumns = [...data.columns, newCol];
    updateData({ ...data, columns: updatedColumns });
  };

  // Delete column
  const handleDeleteColumn = (colId: string) => {
    if (data.columns.length <= 1) return; // Keep at least one column
    const updatedColumns = data.columns.filter((c) => c.id !== colId);
    const updatedRows = data.rows.map((r) => {
      const newCells = { ...r.cells };
      delete newCells[colId];
      return { ...r, cells: newCells };
    });
    setActiveColSettings(null);
    updateData({ ...data, columns: updatedColumns, rows: updatedRows });
  };

  // Update column header or width
  const handleUpdateColumn = (colId: string, updates: Partial<TableColumn>) => {
    const updatedColumns = data.columns.map((c) => {
      if (c.id === colId) {
        return { ...c, ...updates };
      }
      return c;
    });
    updateData({ ...data, columns: updatedColumns });
  };

  const handleSendClick = () => {
    if (onSend) {
      onSend(data);
    }
  };

  const isDark = isSelf && theme !== 'whatsapp';
  const isWA = theme === 'whatsapp';
  const accentColor = isWA ? '#008069' : '#3b82f6';
  const accentBg = isWA ? '#dcfce7' : '#eff6ff';
  const accentText = isWA ? '#008069' : '#1d4ed8';

  const borderColor = isDark ? 'rgba(255, 255, 255, 0.3)' : isWA ? '#bbf7d0' : 'rgba(203, 213, 225, 1)';
  const headerBg = isDark ? 'rgba(0, 0, 0, 0.2)' : isWA ? (isSelf ? '#dcfce7' : '#f0fdf4') : '#f1f5f9';
  const containerBg = isDark ? '#1e293b' : '#ffffff';

  return (
    <div style={{
      margin: '0.45rem 0',
      width: '100%',
      background: containerBg,
      borderRadius: '8px',
      border: `2px solid ${mode === 'recompose' ? accentColor : borderColor}`,
      boxShadow: mode === 'recompose' ? (isWA ? '0 4px 16px rgba(0, 128, 105, 0.2)' : '0 4px 16px rgba(59, 130, 246, 0.2)') : '0 2px 6px rgba(0, 0, 0, 0.05)',
      overflow: 'hidden',
    }}>
      {/* Editor Header Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '6px 10px',
        background: mode === 'recompose' ? accentBg : headerBg,
        borderBottom: `1px solid ${borderColor}`,
        fontSize: '0.75rem',
        fontWeight: 700,
        color: mode === 'recompose' ? accentText : (isDark ? '#f8fafc' : '#334155'),
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span>{mode === 'recompose' ? 'Editing Table (Recompose)' : 'Draft Table'}</span>
          <span style={{ fontSize: '0.68rem', fontWeight: 500, color: '#64748b' }}>
            ({data.rows.length} rows, {data.columns.length} cols)
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <button
            type="button"
            onClick={handleAddColumn}
            title="Add Column"
            style={{
              background: '#e0f2fe',
              color: '#0369a1',
              border: '1px solid #bae6fd',
              borderRadius: '4px',
              padding: '2px 8px',
              fontSize: '0.68rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '3px',
            }}
          >
            <Plus size={12} />
            <span>Col</span>
          </button>

          {mode === 'composer' && onRemove && (
            <button
              type="button"
              onClick={onRemove}
              title="Remove Table"
              style={{
                background: 'transparent',
                border: 'none',
                color: '#ef4444',
                cursor: 'pointer',
                padding: '2px 4px',
              }}
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Matrix Editor Body */}
      <div style={{
        overflowX: 'auto',
        WebkitOverflowScrolling: 'touch',
        maxWidth: '100%',
        padding: '4px',
      }}>
        <table style={{
          width: '100%',
          minWidth: `${Math.max(300, data.columns.length * 110)}px`,
          borderCollapse: 'separate',
          borderSpacing: 0,
          fontSize: '0.8rem',
        }}>
          <thead>
            <tr style={{ background: headerBg }}>
              {data.columns.map((col, idx) => {
                const isSticky = idx === 0;
                const isSettingsOpen = activeColSettings === col.id;
                return (
                  <th
                    key={col.id}
                    style={{
                      padding: '4px 6px',
                      border: `1px solid ${borderColor}`,
                      width: col.width || 'auto',
                      position: isSticky ? 'sticky' : 'relative',
                      left: isSticky ? 0 : undefined,
                      background: isSticky ? (isDark ? '#1e293b' : '#f1f5f9') : undefined,
                      zIndex: isSticky ? 3 : 2,
                      boxShadow: isSticky ? (isDark ? '3px 0 6px -1px rgba(0,0,0,0.45)' : '3px 0 6px -1px rgba(0,0,0,0.1)') : undefined,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <input
                        type="text"
                        value={col.header}
                        onChange={(e) => handleUpdateColumn(col.id, { header: e.target.value })}
                        title="Edit Column Name"
                        style={{
                          width: '100%',
                          minWidth: '60px',
                          border: 'none',
                          background: 'transparent',
                          fontWeight: 700,
                          fontSize: '0.75rem',
                          color: isDark ? '#f8fafc' : '#1e293b',
                          outline: 'none',
                          padding: '2px',
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setActiveColSettings(isSettingsOpen ? null : col.id)}
                        title="Column Width & Settings"
                        style={{
                          background: isSettingsOpen ? '#3b82f6' : 'transparent',
                          color: isSettingsOpen ? '#ffffff' : '#64748b',
                          border: 'none',
                          cursor: 'pointer',
                          padding: '2px',
                          borderRadius: '3px',
                          display: 'flex',
                          alignItems: 'center',
                        }}
                      >
                        <Settings2 size={11} />
                      </button>
                    </div>

                    {/* Column Settings Popover */}
                    {isSettingsOpen && (
                      <div style={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        zIndex: 10,
                        background: '#ffffff',
                        border: '1px solid #cbd5e1',
                        borderRadius: '6px',
                        padding: '8px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                        minWidth: '160px',
                        color: '#1e293b',
                        textAlign: 'left',
                        fontSize: '0.72rem',
                      }}>
                        <div style={{ marginBottom: '6px' }}>
                          <label style={{ display: 'block', fontSize: '0.65rem', color: '#64748b', marginBottom: '2px' }}>
                            Width (% or px):
                          </label>
                          <input
                            type="text"
                            value={col.width || ''}
                            placeholder="e.g. 40% or 120px"
                            onChange={(e) => handleUpdateColumn(col.id, { width: e.target.value })}
                            style={{
                              width: '100%',
                              padding: '3px 6px',
                              border: '1px solid #cbd5e1',
                              borderRadius: '4px',
                              fontSize: '0.72rem',
                            }}
                          />
                        </div>

                        <div style={{ marginBottom: '6px' }}>
                          <label style={{ display: 'block', fontSize: '0.65rem', color: '#64748b', marginBottom: '2px' }}>
                            Alignment:
                          </label>
                          <div style={{ display: 'flex', gap: '4px' }}>
                            {(['left', 'center', 'right'] as const).map((align) => (
                              <button
                                key={align}
                                type="button"
                                onClick={() => handleUpdateColumn(col.id, { align })}
                                style={{
                                  flex: 1,
                                  padding: '2px 4px',
                                  fontSize: '0.65rem',
                                  background: col.align === align ? '#3b82f6' : '#f1f5f9',
                                  color: col.align === align ? '#fff' : '#334155',
                                  border: '1px solid #cbd5e1',
                                  borderRadius: '3px',
                                  cursor: 'pointer',
                                }}
                              >
                                {align}
                              </button>
                            ))}
                          </div>
                        </div>

                        {data.columns.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleDeleteColumn(col.id)}
                            style={{
                              width: '100%',
                              padding: '4px',
                              marginTop: '4px',
                              background: '#fee2e2',
                              color: '#dc2626',
                              border: '1px solid #fca5a5',
                              borderRadius: '4px',
                              fontSize: '0.68rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px',
                            }}
                          >
                            <Trash2 size={11} />
                            <span>Delete Column</span>
                          </button>
                        )}
                      </div>
                    )}
                  </th>
                );
              })}
              <th style={{ width: '32px', border: `1px solid ${borderColor}`, padding: '4px' }}></th>
            </tr>
          </thead>
          <tbody>
            {data.rows.map((row, rIdx) => {
              const rowBg = rIdx % 2 === 1 ? (isDark ? '#1e293b' : '#f8fafc') : (isDark ? '#0f172a' : '#ffffff');
              return (
              <tr key={row.id} style={{ background: rowBg }}>
                {data.columns.map((col, cIdx) => {
                  const isSticky = cIdx === 0;
                  const cellVal = row.cells ? row.cells[col.id] || '' : '';
                  return (
                    <td
                      key={col.id}
                      style={{
                        padding: '2px',
                        border: `1px solid ${borderColor}`,
                        position: isSticky ? 'sticky' : undefined,
                        left: isSticky ? 0 : undefined,
                        background: isSticky ? rowBg : undefined,
                        zIndex: isSticky ? 2 : 1,
                        boxShadow: isSticky ? (isDark ? '3px 0 6px -1px rgba(0,0,0,0.45)' : '3px 0 6px -1px rgba(0,0,0,0.1)') : undefined,
                      }}
                    >
                      <input
                        type="text"
                        value={cellVal}
                        onChange={(e) => handleCellChange(row.id, col.id, e.target.value)}
                        placeholder="..."
                        style={{
                          width: '100%',
                          border: 'none',
                          background: 'transparent',
                          padding: '4px 6px',
                          fontSize: '0.78rem',
                          textAlign: col.align || 'left',
                          color: isDark ? '#f8fafc' : '#1e293b',
                          outline: 'none',
                        }}
                      />
                    </td>
                  );
                })}
                <td style={{
                  padding: '2px',
                  textAlign: 'center',
                  border: `1px solid ${borderColor}`,
                  width: '32px',
                }}>
                  <button
                    type="button"
                    onClick={() => handleDeleteRow(row.id)}
                    title="Delete Row"
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#94a3b8',
                      cursor: 'pointer',
                      padding: '2px',
                      display: 'inline-flex',
                      alignItems: 'center',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = '#ef4444')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = '#94a3b8')}
                  >
                    <Trash2 size={13} />
                  </button>
                </td>
              </tr>
            );
          })}
          </tbody>
        </table>
      </div>

      {/* Editor Bottom Actions */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '6px 10px',
        background: headerBg,
        borderTop: `1px solid ${borderColor}`,
      }}>
        <button
          type="button"
          onClick={handleAddRow}
          style={{
            background: '#ffffff',
            border: '1px solid #cbd5e1',
            borderRadius: '4px',
            padding: '4px 10px',
            fontSize: '0.72rem',
            fontWeight: 600,
            color: '#334155',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          <Plus size={12} />
          <span>Add Row</span>
        </button>

        {mode === 'recompose' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                style={{
                  background: 'transparent',
                  border: '1px solid #cbd5e1',
                  borderRadius: '4px',
                  padding: '4px 10px',
                  fontSize: '0.72rem',
                  fontWeight: 500,
                  color: '#64748b',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
            )}

            <button
              type="button"
              onClick={handleSendClick}
              style={{
                background: accentColor,
                border: 'none',
                borderRadius: '4px',
                padding: '4px 12px',
                fontSize: '0.72rem',
                fontWeight: 600,
                color: '#ffffff',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                boxShadow: `0 1px 3px ${isWA ? 'rgba(0, 128, 105, 0.3)' : 'rgba(37, 99, 235, 0.3)'}`,
              }}
            >
              <Send size={12} />
              <span>Send as New Message</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
