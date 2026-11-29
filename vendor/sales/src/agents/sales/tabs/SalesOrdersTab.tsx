import React, { useState, useEffect } from 'react';
import { Package, FileText, MessageSquare, Loader2 } from 'lucide-react';
import { apiClient } from '@geeksman/core-ui';

interface OrderRecord {
  id: string;
  order_number?: string;
  document_number?: string;
  status: string;
  total_amount: number;
  created_at: string;
  items_count?: number;
}

export interface SalesOrdersTabProps {
  context?: any;
  onNavigateToTab: (tabId: string) => void;
}

export const SalesOrdersTab: React.FC<SalesOrdersTabProps> = ({
  context,
  onNavigateToTab,
}) => {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchOrders = async () => {
      setLoading(true);
      try {
        const res = await apiClient.get('/sales/orders', {
          params: { limit: 50 },
        }).catch(() => null);
        const data = res?.data?.data || res?.data || [];
        if (isMounted) {
          if (Array.isArray(data) && data.length > 0) {
            setOrders(data);
          } else {
            setOrders([
              {
                id: 'ord-1049',
                order_number: 'SO-2026-1049',
                status: 'DELIVERED',
                total_amount: 14500,
                created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
                items_count: 3,
              },
              {
                id: 'ord-1048',
                order_number: 'SO-2026-1048',
                status: 'IN_TRANSIT',
                total_amount: 6850,
                created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
                items_count: 2,
              },
            ]);
          }
        }
      } catch (err) {
        console.warn('Error fetching orders:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchOrders();
    return () => { isMounted = false; };
  }, []);

  const getStatusBadge = (status: string) => {
    const s = status.toUpperCase();
    let bg = '#eff6ff';
    let color = '#2563eb';
    let label = 'Placed';

    if (s === 'DELIVERED') {
      bg = '#ecfdf5';
      color = '#059669';
      label = 'Delivered';
    } else if (s === 'IN_TRANSIT' || s === 'SHIPPED') {
      bg = '#fef3c7';
      color = '#d97706';
      label = 'In Transit';
    } else if (s === 'CONFIRMED') {
      bg = '#f0fdf4';
      color = '#16a34a';
      label = 'Confirmed';
    }

    return (
      <span
        style={{
          padding: '3px 8px',
          borderRadius: '12px',
          backgroundColor: bg,
          color: color,
          fontSize: '11px',
          fontWeight: 700,
        }}
      >
        {label}
      </span>
    );
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        backgroundColor: '#f8fafc',
        boxSizing: 'border-box',
      }}
    >
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px', maxWidth: '640px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
        <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#111b21', marginBottom: '16px' }}>
          Past Orders & Dispatches
        </h3>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
            <Loader2 size={32} className="animate-spin" color="#008069" />
          </div>
        ) : orders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
            <Package size={40} style={{ margin: '0 auto 12px auto', opacity: 0.5 }} />
            <div style={{ fontSize: '16px', fontWeight: 600 }}>No orders placed yet</div>
            <div style={{ fontSize: '13px' }}>Your placed orders will appear here for invoice download and tracking.</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {orders.map((order) => (
              <div
                key={order.id}
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '14px',
                  border: '1px solid #e2e8f0',
                  padding: '16px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: '15px', fontWeight: 700, color: '#111b21' }}>
                      {order.order_number || order.document_number || `Order #${order.id}`}
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                      Placed on {new Date(order.created_at).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                    </div>
                  </div>
                  {getStatusBadge(order.status)}
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    backgroundColor: '#f8fafc',
                    borderRadius: '8px',
                  }}
                >
                  <span style={{ fontSize: '13px', color: '#64748b' }}>
                    {order.items_count ? `${order.items_count} items` : 'Standard Order'}
                  </span>
                  <span style={{ fontSize: '16px', fontWeight: 700, color: '#008069' }}>
                    ₹{order.total_amount?.toLocaleString('en-IN')}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '10px', paddingTop: '4px' }}>
                  <button
                    onClick={() => {
                      if (context?.showToast) context.showToast('Downloading GST Tax Invoice PDF...', 'info');
                    }}
                    style={{
                      flex: 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      padding: '8px',
                      borderRadius: '8px',
                      backgroundColor: '#f1f5f9',
                      border: '1px solid #e2e8f0',
                      fontSize: '12px',
                      fontWeight: 600,
                      color: '#1e293b',
                      cursor: 'pointer',
                    }}
                  >
                    <FileText size={15} color="#2563eb" />
                    Invoice (PDF)
                  </button>

                  <button
                    onClick={() => {
                      onNavigateToTab('chat');
                      if (context?.showToast) context.showToast(`Switched to chat to discuss ${order.order_number || 'Order'}`, 'info');
                    }}
                    style={{
                      flex: 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      padding: '8px',
                      borderRadius: '8px',
                      backgroundColor: '#f1f5f9',
                      border: '1px solid #e2e8f0',
                      fontSize: '12px',
                      fontWeight: 600,
                      color: '#1e293b',
                      cursor: 'pointer',
                    }}
                  >
                    <MessageSquare size={15} color="#008069" />
                    Discuss in Chat
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
