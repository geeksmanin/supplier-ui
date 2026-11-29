import React from 'react';
import { Package, CheckSquare, Square, RefreshCw } from 'lucide-react';
import { Select } from '@geeksman/core-ui';
import { CustomerReferenceOrder, AffectedItem } from '../../../../types/customerSupport';

interface CustomerOrderPickerProps {
  orders: CustomerReferenceOrder[];
  selectedOrderId: string;
  onSelectOrder: (orderId: string, orderNumber: string) => void;
  affectedItems: AffectedItem[];
  onToggleItem: (item: AffectedItem) => void;
  loadingItems?: boolean;
  disabled?: boolean;
}

export const CustomerOrderPicker: React.FC<CustomerOrderPickerProps> = ({
  orders,
  selectedOrderId,
  onSelectOrder,
  affectedItems,
  onToggleItem,
  loadingItems = false,
  disabled = false,
}) => {
  const selectedOrder = orders.find((o) => o.id === selectedOrderId);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569', display: 'flex', alignItems: 'center', gap: '6px' }}>
        <Package size={14} color="#008069" />
        Select Related Order <span style={{ color: '#ef4444' }}>*</span>
      </label>

      <Select
        value={selectedOrderId}
        onChange={(val) => {
          const id = String(val || '');
          const ord = orders.find((o) => o.id === id);
          onSelectOrder(id, ord ? ord.number : '');
        }}
        disabled={disabled}
        placeholder={`-- Choose an order (${orders.length} available) --`}
        options={orders.map((ord) => ({
          value: ord.id,
          label: `${ord.number} · ₹${ord.total_amount.toLocaleString()} (${ord.status})`,
        }))}
      />

      {selectedOrder && (
        <div
          style={{
            padding: '10px 12px',
            borderRadius: '8px',
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            fontSize: '12px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', color: '#64748b' }}>
            <span>Order Date: <strong>{selectedOrder.date ? new Date(selectedOrder.date).toLocaleDateString() : 'Recent'}</strong></span>
            <span>Total: <strong>₹{selectedOrder.total_amount.toLocaleString()}</strong></span>
          </div>

          {loadingItems ? (
            <div style={{ marginTop: '8px', borderTop: '1px solid #e2e8f0', paddingTop: '8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ height: '14px', width: '50%', backgroundColor: '#e2e8f0', borderRadius: '4px' }} />
              <div style={{ height: '28px', width: '100%', backgroundColor: '#f1f5f9', borderRadius: '6px', border: '1px solid #e2e8f0' }} />
            </div>
          ) : selectedOrder.items && selectedOrder.items.length > 0 ? (
            <div style={{ marginTop: '8px', borderTop: '1px solid #e2e8f0', paddingTop: '8px' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: '6px' }}>
                Select Specific Items Affected (Optional):
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {selectedOrder.items.map((item) => {
                  const isChecked = affectedItems.some((ai) => ai.id === item.id);
                  return (
                    <div
                      key={item.id}
                      onClick={() =>
                        !disabled &&
                        onToggleItem({
                          id: item.id,
                          name: item.product_name,
                          sku: item.sku,
                          quantity: item.quantity,
                        })
                      }
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '6px 8px',
                        borderRadius: '6px',
                        backgroundColor: isChecked ? '#e6f4ea' : '#ffffff',
                        border: isChecked ? '1px solid #008069' : '1px solid #e2e8f0',
                        cursor: disabled ? 'not-allowed' : 'pointer',
                        transition: 'background-color 0.15s ease',
                      }}
                    >
                      {isChecked ? <CheckSquare size={16} color="#008069" /> : <Square size={16} color="#94a3b8" />}
                      <span style={{ flex: 1, fontSize: '12px', color: '#1e293b' }}>
                        {item.product_name} <span style={{ color: '#64748b' }}>(Qty: {item.quantity})</span>
                      </span>
                      <span style={{ fontSize: '11px', fontWeight: 600, color: '#008069' }}>
                        ₹{(item.unit_price * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div style={{ marginTop: '8px', borderTop: '1px solid #e2e8f0', paddingTop: '8px', color: '#64748b', fontSize: '11.5px' }}>
              Entire order is selected.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
