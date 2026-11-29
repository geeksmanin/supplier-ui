import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@geeksman/core-ui';
import { useWarehouseHub } from '../hooks/useWarehouseHub';
import { 
  Truck, 
  ClipboardCheck, 
  Layers, 
  Settings, 
  Plus, 
  RefreshCw,
  Box,
  MapPin,
  Camera
} from 'lucide-react';
import { WarehouseSummaryMetrics } from './WarehouseHub.types';

export const WarehouseHubMobile: React.FC = () => {
  const navigate = useNavigate();
  const { loading, recentGRNs, refetch: fetchHubData } = useWarehouseHub(4);

  const quickActions = [
    {
      id: 'grn_qc',
      title: 'GRN Inspection',
      subtitle: 'QC Pass/Fail & Approval',
      icon: <ClipboardCheck size={22} color="#059669" />,
      bg: '#ecfdf5',
      border: '#a7f3d0',
      btnText: '+ Create GRN',
      path: '/inventory-grn/new',
      listPath: '/inventory-grn'
    },
    {
      id: 'putaway',
      title: 'Location & Bins',
      subtitle: 'Inventory Allocation',
      icon: <MapPin size={22} color="#7c3aed" />,
      bg: '#f5f3ff',
      border: '#ddd6fe',
      btnText: 'View Bins',
      path: '/inventory-location',
      listPath: '/inventory-location'
    },
    {
      id: 'ledgers',
      title: 'Stock Ledgers',
      subtitle: 'Double-entry stock moves',
      icon: <Layers size={22} color="#d97706" />,
      bg: '#fffbeb',
      border: '#fde68a',
      btnText: 'Stock Audit',
      path: '/inventory/stock-ledgers',
      listPath: '/inventory/stock-ledgers'
    }
  ];

  return (
    <div style={{ padding: '1rem', backgroundColor: '#f8fafc', minHeight: '100vh', paddingBottom: '5rem' }}>
      {/* Mobile Top Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Box size={22} color="#3b82f6" />
            Warehouse Hub
          </h1>
          <p style={{ fontSize: '0.75rem', color: '#64748b', margin: '0.15rem 0 0 0' }}>
            Inward reception, QC inspection & putaway
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={fetchHubData}
            disabled={loading}
            style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              padding: '6px',
              cursor: 'pointer'
            }}
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
          <button
            onClick={() => navigate('/warehouse/settings')}
            style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              padding: '6px',
              cursor: 'pointer'
            }}
          >
            <Settings size={16} />
          </button>
        </div>
      </div>

      {/* Quick Action Tiles */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.25rem' }}>
        {quickActions.map((action) => (
          <div
            key={action.id}
            onClick={() => navigate(action.path)}
            style={{
              backgroundColor: action.bg,
              border: `1px solid ${action.border}`,
              borderRadius: '12px',
              padding: '0.875rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              cursor: 'pointer'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
              <div style={{ 
                width: '32px', 
                height: '32px', 
                borderRadius: '8px', 
                backgroundColor: '#ffffff', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                boxShadow: '0 1px 2px rgba(0,0,0,0.06)'
              }}>
                {action.icon}
              </div>
            </div>
            <div style={{ fontWeight: '700', fontSize: '0.85rem', color: '#0f172a' }}>
              {action.title}
            </div>
            <div style={{ fontSize: '0.7rem', color: '#64748b', marginBottom: '0.5rem' }}>
              {action.subtitle}
            </div>
            <div style={{ display: 'flex', gap: '0.35rem' }}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(action.listPath);
                }}
                style={{
                  fontSize: '0.7rem',
                  fontWeight: '600',
                  padding: '4px 6px',
                  borderRadius: '6px',
                  border: `1px solid ${action.border}`,
                  backgroundColor: '#ffffff',
                  color: '#334155',
                  flex: 1
                }}
              >
                List
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(action.path);
                }}
                style={{
                  fontSize: '0.7rem',
                  fontWeight: '600',
                  padding: '4px 6px',
                  borderRadius: '6px',
                  border: 'none',
                  backgroundColor: '#0f172a',
                  color: '#ffffff',
                  flex: 1
                }}
              >
                Open
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Inward GRNs */}
      <div style={{ 
        backgroundColor: '#ffffff', 
        borderRadius: '12px', 
        border: '1px solid #e2e8f0', 
        padding: '1rem', 
        marginBottom: '1rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <ClipboardCheck size={16} color="#059669" />
            <h3 style={{ fontSize: '0.9rem', fontWeight: '700', margin: 0, color: '#0f172a' }}>
              Recent Inward GRNs
            </h3>
          </div>
          <button
            onClick={() => navigate('/inventory-grn')}
            style={{ fontSize: '0.75rem', color: '#059669', background: 'none', border: 'none', fontWeight: '600' }}
          >
            All &rarr;
          </button>
        </div>

        {recentGRNs.length === 0 ? (
          <p style={{ fontSize: '0.8rem', color: '#94a3b8', textAlign: 'center', margin: '1rem 0' }}>No GRNs recorded yet</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {recentGRNs.map((grn: any) => (
              <div
                key={grn.id}
                onClick={() => navigate(`/inventory-grn/${grn.id}`)}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '0.6rem 0.75rem',
                  borderRadius: '8px',
                  backgroundColor: '#f8fafc',
                  border: '1px solid #f1f5f9'
                }}
              >
                <div>
                  <div style={{ fontWeight: '600', fontSize: '0.8rem', color: '#0f172a' }}>
                    {grn.grn_number || `GRN #${grn.id}`}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#64748b' }}>
                    {grn.supplier_name || 'Inward Receipt'}
                  </div>
                </div>
                <span style={{
                  fontSize: '0.65rem',
                  fontWeight: '600',
                  padding: '2px 6px',
                  borderRadius: '8px',
                  backgroundColor: grn.status === 'completed' || grn.status === 'approved' ? '#ecfdf5' : '#eff6ff',
                  color: grn.status === 'completed' || grn.status === 'approved' ? '#059669' : '#2563eb'
                }}>
                  {grn.status || 'RECORDED'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Sticky Bottom Action Bar */}
      <div style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#ffffff',
        borderTop: '1px solid #e2e8f0',
        padding: '0.75rem 1rem',
        display: 'flex',
        gap: '0.75rem',
        zIndex: 50,
        boxShadow: '0 -2px 10px rgba(0,0,0,0.05)'
      }}>
        <Button
          variant="secondary"
          onClick={() => navigate('/inventory-grn')}
          style={{ flex: 1, borderRadius: '8px', fontSize: '0.8rem' }}
        >
          All GRNs
        </Button>
        <Button
          variant="primary"
          onClick={() => navigate('/inventory-grn/new')}
          style={{ flex: 1, borderRadius: '8px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem' }}
        >
          <ClipboardCheck size={15} />
          + New GRN
        </Button>
      </div>
    </div>
  );
};
