import React from 'react';
import { Trash2 } from 'lucide-react';
import { TableColumn } from '../../types/table';

interface ChatTableColSettingsProps {
  col: TableColumn;
  canDelete: boolean;
  onUpdateColumn: (colId: string, updates: Partial<TableColumn>) => void;
  onDeleteColumn: (colId: string) => void;
}

export const ChatTableColSettings: React.FC<ChatTableColSettingsProps> = ({
  col,
  canDelete,
  onUpdateColumn,
  onDeleteColumn,
}) => (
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
        onChange={(e) => onUpdateColumn(col.id, { width: e.target.value })}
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
            onClick={() => onUpdateColumn(col.id, { align })}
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

    {canDelete && (
      <button
        type="button"
        onClick={() => onDeleteColumn(col.id)}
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
);
