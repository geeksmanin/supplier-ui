import React, { useState } from 'react';
import { X, Table, ShoppingBag, LayoutGrid, Check, Sparkles } from 'lucide-react';
import { TableData } from '../../types/table';
import { TABLE_PRESETS, ORDER_ITEMS_PRESET } from './OrderTablePresets';
import { OrderItemLine, createOrderItemsTableData } from '../../utils/orderTableUtils';

export interface InsertTableModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsert: (data: TableData) => void;
  orderItems?: OrderItemLine[];
  orderCaption?: string;
}

export const InsertTableModal: React.FC<InsertTableModalProps> = ({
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
      const data = createOrderItemsTableData(orderItems, orderCaption || 'Order Items & Quantities');
      onInsert(data);
    } else if (selectedPresetId === 'custom') {
      const columns = Array.from({ length: Math.max(1, customCols) }, (_, i) => ({
        id: `col_${i + 1}`,
        header: `Column ${i + 1}`,
        width: `${Math.round(100 / customCols)}%`,
        align: 'left' as const,
      }));

      const rows = Array.from({ length: Math.max(1, customRows) }, (_, r) => {
        const cells: Record<string, string> = {};
        columns.forEach((c) => {
          cells[c.id] = '';
        });
        return { id: `row_${r + 1}`, cells };
      });

      onInsert({ columns, rows });
    } else {
      const preset = TABLE_PRESETS.find((p) => p.id === selectedPresetId) || ORDER_ITEMS_PRESET;
      // Deep clone the preset data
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
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.45)',
      backdropFilter: 'blur(3px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      padding: '1rem',
    }}>
      <div style={{
        background: '#ffffff',
        borderRadius: '12px',
        width: '100%',
        maxWidth: '460px',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
        border: '1px solid #e2e8f0',
        overflow: 'hidden',
        animation: 'scaleIn 0.15s ease-out',
      }}>
        {/* Header */}
        <div style={{
          padding: '14px 18px',
          borderBottom: '1px solid #e2e8f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: '#f8fafc',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{
              width: '28px',
              height: '28px',
              borderRadius: '6px',
              background: '#e0f2fe',
              color: '#0284c7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Table size={16} />
            </div>
            <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>
              Insert Table
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: '#64748b',
              padding: '4px',
              borderRadius: '6px',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div style={{ padding: '16px 18px' }}>
          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#475569', marginBottom: '8px' }}>
            Choose a Template or Custom Grid:
          </label>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
            {/* Active Order Items (Contextual) */}
            {hasOrderItems && orderItems && (
              <div
                onClick={() => setSelectedPresetId('active_order_items')}
                style={{
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: `1.5px solid ${selectedPresetId === 'active_order_items' ? '#2563eb' : '#93c5fd'}`,
                  background: selectedPresetId === 'active_order_items' ? '#eff6ff' : '#f0fdf4',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  transition: 'all 0.15s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    backgroundColor: '#dbeafe',
                    color: '#2563eb',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <ShoppingBag size={18} />
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#1e3a8a' }}>
                        Active Order Items
                      </span>
                      <span style={{
                        fontSize: '0.65rem',
                        fontWeight: 700,
                        backgroundColor: '#2563eb',
                        color: '#ffffff',
                        padding: '1px 6px',
                        borderRadius: '10px'
                      }}>
                        {orderItems.length} {orderItems.length === 1 ? 'item' : 'items'}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.7rem', color: '#475569' }}>
                      Insert prefilled table with all active order products, quantities, rates and amounts
                    </div>
                  </div>
                </div>
                {selectedPresetId === 'active_order_items' && <Check size={16} style={{ color: '#2563eb' }} />}
              </div>
            )}

            {/* Presets */}
            {TABLE_PRESETS.map((preset) => {
              const isSelected = selectedPresetId === preset.id;
              return (
                <div
                  key={preset.id}
                  onClick={() => setSelectedPresetId(preset.id)}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: `1.5px solid ${isSelected ? '#2563eb' : '#e2e8f0'}`,
                    background: isSelected ? '#eff6ff' : '#ffffff',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                      color: isSelected ? '#2563eb' : '#64748b',
                    }}>
                      {preset.id === 'order_items' ? <ShoppingBag size={18} /> : <Table size={18} />}
                    </div>
                    <div>
                      <div style={{ fontSize: '0.82rem', fontWeight: 700, color: isSelected ? '#1e3a8a' : '#1e293b' }}>
                        {preset.name}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: '#64748b' }}>
                        {preset.description} ({preset.data.columns.map((c) => c.header).join(', ')})
                      </div>
                    </div>
                  </div>
                  {isSelected && <Check size={16} style={{ color: '#2563eb' }} />}
                </div>
              );
            })}

            {/* Custom Grid */}
            <div
              onClick={() => setSelectedPresetId('custom')}
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                border: `1.5px solid ${selectedPresetId === 'custom' ? '#2563eb' : '#e2e8f0'}`,
                background: selectedPresetId === 'custom' ? '#eff6ff' : '#ffffff',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <LayoutGrid size={18} style={{ color: selectedPresetId === 'custom' ? '#2563eb' : '#64748b' }} />
                <div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, color: selectedPresetId === 'custom' ? '#1e3a8a' : '#1e293b' }}>
                    Custom Grid Matrix
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#64748b' }}>
                    Specify your own number of columns and rows
                  </div>
                </div>
              </div>
              {selectedPresetId === 'custom' && <Check size={16} style={{ color: '#2563eb' }} />}
            </div>
          </div>

          {/* Custom Matrix Inputs */}
          {selectedPresetId === 'custom' && (
            <div style={{
              background: '#f8fafc',
              padding: '10px 14px',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              display: 'flex',
              gap: '12px',
              marginBottom: '16px',
            }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                  Columns:
                </label>
                <input
                  type="number"
                  min={1}
                  max={8}
                  value={customCols}
                  onChange={(e) => setCustomCols(parseInt(e.target.value) || 1)}
                  style={{
                    width: '100%',
                    padding: '5px 8px',
                    borderRadius: '6px',
                    border: '1px solid #cbd5e1',
                    fontSize: '0.8rem',
                  }}
                />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                  Initial Rows:
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={customRows}
                  onChange={(e) => setCustomRows(parseInt(e.target.value) || 1)}
                  style={{
                    width: '100%',
                    padding: '5px 8px',
                    borderRadius: '6px',
                    border: '1px solid #cbd5e1',
                    fontSize: '0.8rem',
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{
          padding: '12px 18px',
          borderTop: '1px solid #e2e8f0',
          background: '#f8fafc',
          display: 'flex',
          justifyContent: 'flex-end',
          gap: '8px',
        }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '6px 14px',
              borderRadius: '6px',
              border: '1px solid #cbd5e1',
              background: '#ffffff',
              fontSize: '0.8rem',
              fontWeight: 600,
              color: '#475569',
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            style={{
              padding: '6px 16px',
              borderRadius: '6px',
              border: 'none',
              background: '#2563eb',
              fontSize: '0.8rem',
              fontWeight: 600,
              color: '#ffffff',
              cursor: 'pointer',
              boxShadow: '0 2px 4px rgba(37, 99, 235, 0.25)',
            }}
          >
            Insert Table
          </button>
        </div>
      </div>
    </div>
  );
};
