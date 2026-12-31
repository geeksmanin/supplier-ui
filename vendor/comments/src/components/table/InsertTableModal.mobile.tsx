import React, { useState } from 'react';
import { X, Table, ShoppingBag, LayoutGrid, Check } from 'lucide-react';
import { TableData } from '../../types/table';
import { TABLE_PRESETS, ORDER_ITEMS_PRESET } from './OrderTablePresets';
import { createOrderItemsTableData } from '../../utils/orderTableUtils';
import type { InsertTableModalProps } from './InsertTableModal';

export const InsertTableModalMobile: React.FC<InsertTableModalProps> = ({
  isOpen,
  onClose,
  onInsert,
  orderItems,
  orderCaption,
}) => {
  const hasOrderItems = Boolean(orderItems && orderItems.length > 0);
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    hasOrderItems ? 'active_order_items' : 'order_items'
  );
  const [customCols, setCustomCols] = useState<number>(3);
  const [customRows, setCustomRows] = useState<number>(2);

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (selectedPresetId === 'active_order_items' && hasOrderItems && orderItems) {
      onInsert(createOrderItemsTableData(orderItems, orderCaption || 'Order Items & Quantities'));
    } else if (selectedPresetId === 'custom') {
      const columns = Array.from({ length: Math.max(1, customCols) }, (_, i) => ({
        id: `col_${i + 1}`,
        header: `Column ${i + 1}`,
        width: `${Math.round(100 / customCols)}%`,
        align: 'left' as const,
      }));
      const rows = Array.from({ length: Math.max(1, customRows) }, (_, r) => {
        const cells: Record<string, string> = {};
        columns.forEach((c) => { cells[c.id] = ''; });
        return { id: `row_${r + 1}`, cells };
      });
      onInsert({ columns, rows });
    } else {
      const preset = TABLE_PRESETS.find((p) => p.id === selectedPresetId) || ORDER_ITEMS_PRESET;
      const cloned: TableData = {
        columns: preset.data.columns.map((c) => ({ ...c })),
        rows: preset.data.rows.map((r) => ({ ...r, cells: { ...r.cells } })),
        caption: preset.data.caption,
      };
      onInsert(cloned);
    }
    onClose();
  };

  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.55)', backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 9999 }} onClick={onClose}>
      <div style={{ background: '#ffffff', borderRadius: '20px 20px 0 0', width: '100%', maxHeight: '88vh', display: 'flex', flexDirection: 'column', boxShadow: '0 -10px 30px rgba(0, 0, 0, 0.2)', overflow: 'hidden' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ width: '36px', height: '4px', borderRadius: '2px', backgroundColor: '#cbd5e1', margin: '10px auto 0' }} />
        <div style={{ padding: '12px 16px', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '28px', height: '28px', borderRadius: '6px', background: '#e0f2fe', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Table size={16} />
            </div>
            <h3 style={{ margin: 0, fontSize: '0.98rem', fontWeight: 700, color: '#0f172a' }}>Insert Table</h3>
          </div>
          <button type="button" onClick={onClose} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b', padding: '4px' }}>
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: '14px 16px', overflowY: 'auto', flex: 1 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
            {hasOrderItems && orderItems && (
              <div onClick={() => setSelectedPresetId('active_order_items')} style={{ padding: '12px', borderRadius: '10px', border: `1.5px solid ${selectedPresetId === 'active_order_items' ? '#2563eb' : '#93c5fd'}`, background: selectedPresetId === 'active_order_items' ? '#eff6ff' : '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <ShoppingBag size={18} style={{ color: '#2563eb' }} />
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#1e3a8a' }}>Active Order Items ({orderItems.length})</div>
                    <div style={{ fontSize: '0.72rem', color: '#475569' }}>Prefilled with active order products</div>
                  </div>
                </div>
                {selectedPresetId === 'active_order_items' && <Check size={16} style={{ color: '#2563eb' }} />}
              </div>
            )}

            {TABLE_PRESETS.map((preset) => {
              const isSelected = selectedPresetId === preset.id;
              return (
                <div key={preset.id} onClick={() => setSelectedPresetId(preset.id)} style={{ padding: '12px', borderRadius: '10px', border: `1.5px solid ${isSelected ? '#2563eb' : '#e2e8f0'}`, background: isSelected ? '#eff6ff' : '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ color: isSelected ? '#2563eb' : '#64748b' }}>
                      {preset.id === 'order_items' ? <ShoppingBag size={18} /> : <Table size={18} />}
                    </div>
                    <div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: isSelected ? '#1e3a8a' : '#1e293b' }}>{preset.name}</div>
                      <div style={{ fontSize: '0.72rem', color: '#64748b' }}>{preset.description}</div>
                    </div>
                  </div>
                  {isSelected && <Check size={16} style={{ color: '#2563eb' }} />}
                </div>
              );
            })}

            <div onClick={() => setSelectedPresetId('custom')} style={{ padding: '12px', borderRadius: '10px', border: `1.5px solid ${selectedPresetId === 'custom' ? '#2563eb' : '#e2e8f0'}`, background: selectedPresetId === 'custom' ? '#eff6ff' : '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <LayoutGrid size={18} style={{ color: selectedPresetId === 'custom' ? '#2563eb' : '#64748b' }} />
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: selectedPresetId === 'custom' ? '#1e3a8a' : '#1e293b' }}>Custom Grid Matrix</div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Specify columns and rows</div>
                </div>
              </div>
              {selectedPresetId === 'custom' && <Check size={16} style={{ color: '#2563eb' }} />}
            </div>
          </div>

          {selectedPresetId === 'custom' && (
            <div style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: '10px', border: '1px solid #e2e8f0', display: 'flex', gap: '12px', marginBottom: '12px' }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>Columns:</label>
                <input type="number" min={1} max={8} value={customCols} onChange={(e) => setCustomCols(parseInt(e.target.value) || 1)} style={{ width: '100%', padding: '6px 8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>Initial Rows:</label>
                <input type="number" min={1} max={20} value={customRows} onChange={(e) => setCustomRows(parseInt(e.target.value) || 1)} style={{ width: '100%', padding: '6px 8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }} />
              </div>
            </div>
          )}
        </div>

        <div style={{ padding: '12px 16px 20px', borderTop: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', gap: '10px' }}>
          <button type="button" onClick={onClose} style={{ flex: 1, padding: '10px', borderRadius: '10px', border: '1px solid #cbd5e1', background: '#ffffff', fontSize: '0.88rem', fontWeight: 600, color: '#475569' }}>Cancel</button>
          <button type="button" onClick={handleConfirm} style={{ flex: 2, padding: '10px', borderRadius: '10px', border: 'none', background: '#2563eb', fontSize: '0.88rem', fontWeight: 700, color: '#ffffff' }}>Insert Table</button>
        </div>
      </div>
    </div>
  );
};
