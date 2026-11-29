import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@geeksman/core-ui';
import { useWarehouseHub } from '../hooks/useWarehouseHub';
import { 
  Truck, 
  ClipboardCheck, 
  Layers, 
  Settings, 
  ArrowRight, 
  Plus, 
  RefreshCw,
  Box,
  MapPin,
  CheckCircle2,
  Clock,
  ShieldCheck
} from 'lucide-react';
import { WarehouseSummaryMetrics } from './WarehouseHub.types';

export const WarehouseHubDesktop: React.FC = () => {
  const navigate = useNavigate();
  const { loading, metrics, recentGRNs, refetch: fetchHubData } = useWarehouseHub(5);

  const stages = [
    {
      id: 'qc_grn',
      num: '1',
      title: 'GRN & QC Inspection',
      subtitle: 'Pass/Fail inspection & item photos',
      desc: 'Receiving staff inspect items against PO, record passed/failed quantities, attach damage photos, and submit for supervisor approval.',
      path: '/inventory-grn',
      createPath: '/inventory-grn/new',
      createLabel: '+ New GRN',
      icon: <ClipboardCheck size={24} color="#059669" />,
      bg: '#ecfdf5',
      border: '#a7f3d0',
      btnColor: '#059669'
    },
    {
      id: 'putaway_bins',
      num: '2',
      title: 'Location & Bin Putaway',
      subtitle: 'Warehouse bin transfers',
      desc: 'Move approved goods from inward staging/QC zones to storage racks, aisles, and target bins across hubs.',
      path: '/inventory-location',
      createPath: '/inventory-orders/new',
      createLabel: '+ Transfer / Order',
      icon: <MapPin size={24} color="#7c3aed" />,
      bg: '#f5f3ff',
      border: '#ddd6fe',
      btnColor: '#7c3aed'
    },
    {
      id: 'stock_ledgers',
      num: '3',
      title: 'Double-Entry Stock Ledgers',
      subtitle: 'Real-time accounting & audit trail',
      desc: 'Automatic stock voucher posting upon GRN approval. View item holding statements, warehouse accounts, and reconciliation logs.',
      path: '/inventory/stock-ledgers',
      createPath: '/inventory/stock-ledgers?action=post_voucher',
      createLabel: '+ Stock Voucher',
      icon: <Layers size={24} color="#d97706" />,
      bg: '#fffbeb',
      border: '#fde68a',
      btnColor: '#d97706'
    }
  ];

  return (
    <div style={{ padding: '1.5rem 2rem', backgroundColor: '#f8fafc', minHeight: '100vh', width: '100%' }}>
      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Box size={26} color="#3b82f6" />
            Warehouse Operations & Inward Procurement Hub
          </h1>
          <p style={{ fontSize: '0.875rem', color: '#64748b', margin: '0.25rem 0 0 0' }}>
            Orchestrate GRN quality inspections, bin putaways, and double-entry stock ledgers seamlessly.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <Button 
            variant="secondary" 
            onClick={fetchHubData} 
            disabled={loading}
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', borderRadius: '8px' }}
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            Refresh
          </Button>

          <Button 
            variant="secondary" 
            onClick={() => navigate('/warehouse/settings')}
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', borderRadius: '8px' }}
          >
            <Settings size={15} />
            Warehouse Settings
          </Button>

          <Button 
            variant="primary" 
            onClick={() => navigate('/inventory-grn/new')}
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', borderRadius: '8px' }}
          >
            <Plus size={15} />
            + New Inward GRN
          </Button>
        </div>
      </div>

      {/* Lifecycle Flow Header Banner */}
      <div style={{ 
        backgroundColor: '#ffffff', 
        borderRadius: '12px', 
        border: '1px solid #e2e8f0', 
        padding: '1.25rem 1.5rem', 
        marginBottom: '1.5rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#475569' }}>
            End-to-End Inward Procurement Lifecycle
          </span>
          <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <ShieldCheck size={14} color="#10b981" /> Photo Verification & Approval Enforced
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
          {stages.map((stage) => (
            <div 
              key={stage.id}
              style={{
                backgroundColor: stage.bg,
                border: `1px solid ${stage.border}`,
                borderRadius: '10px',
                padding: '1.1rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                cursor: 'pointer'
              }}
              onClick={() => navigate(stage.path)}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <div style={{ 
                    width: '32px', 
                    height: '32px', 
                    borderRadius: '50%', 
                    backgroundColor: '#ffffff', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.08)'
                  }}>
                    {stage.icon}
                  </div>
                  <span style={{ 
                    fontSize: '0.75rem', 
                    fontWeight: '700', 
                    backgroundColor: '#ffffff', 
                    padding: '2px 8px', 
                    borderRadius: '12px', 
                    color: stage.btnColor 
                  }}>
                    Step {stage.num}
                  </span>
                </div>

                <h3 style={{ fontSize: '0.95rem', fontWeight: '700', color: '#0f172a', margin: '0 0 0.25rem 0' }}>
                  {stage.title}
                </h3>
                <p style={{ fontSize: '0.75rem', fontWeight: '600', color: stage.btnColor, margin: '0 0 0.5rem 0' }}>
                  {stage.subtitle}
                </p>
                <p style={{ fontSize: '0.8rem', color: '#475569', margin: '0 0 1rem 0', lineHeight: '1.35' }}>
                  {stage.desc}
                </p>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(stage.path);
                  }}
                  style={{
                    flex: 1,
                    padding: '6px 10px',
                    fontSize: '0.75rem',
                    fontWeight: '600',
                    borderRadius: '6px',
                    border: `1px solid ${stage.border}`,
                    backgroundColor: '#ffffff',
                    color: stage.btnColor,
                    cursor: 'pointer'
                  }}
                >
                  View All
                </button>
                {stage.createPath && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(stage.createPath!);
                    }}
                    style={{
                      flex: 1,
                      padding: '6px 10px',
                      fontSize: '0.75rem',
                      fontWeight: '600',
                      borderRadius: '6px',
                      border: 'none',
                      backgroundColor: stage.btnColor,
                      color: '#ffffff',
                      cursor: 'pointer'
                    }}
                  >
                    {stage.createLabel}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Section: Recent GRNs */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
        {/* Recent GRNs Card */}
        <div style={{ 
          backgroundColor: '#ffffff', 
          borderRadius: '12px', 
          border: '1px solid #e2e8f0', 
          padding: '1.25rem 1.5rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ClipboardCheck size={18} color="#059669" />
              <h3 style={{ fontSize: '1rem', fontWeight: '700', margin: 0, color: '#0f172a' }}>
                Goods Receipt Notes (GRN)
              </h3>
            </div>
            <button 
              onClick={() => navigate('/inventory-grn')}
              style={{ fontSize: '0.8rem', color: '#059669', background: 'none', border: 'none', cursor: 'pointer', fontWeight: '600' }}
            >
              View All &rarr;
            </button>
          </div>

          {recentGRNs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem 1rem', color: '#94a3b8' }}>
              <p style={{ margin: 0, fontSize: '0.875rem' }}>No goods receipt notes recorded yet</p>
              <Button 
                variant="secondary" 
                onClick={() => navigate('/inventory-grn/new')} 
                style={{ marginTop: '0.75rem' }}
              >
                + Create First GRN
              </Button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {recentGRNs.map((grn: any) => (
                <div 
                  key={grn.id}
                  onClick={() => navigate(`/inventory-grn/${grn.id}`)}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.75rem 1rem',
                    borderRadius: '8px',
                    border: '1px solid #f1f5f9',
                    backgroundColor: '#fafbfc',
                    cursor: 'pointer'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: '600', fontSize: '0.875rem', color: '#0f172a' }}>
                      {grn.grn_number || `GRN #${grn.id}`}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                      {grn.supplier_name || 'Vendor Consignment'}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{
                      display: 'inline-block',
                      padding: '2px 8px',
                      borderRadius: '12px',
                      fontSize: '0.7rem',
                      fontWeight: '600',
                      backgroundColor: grn.status === 'completed' ? '#ecfdf5' : grn.status === 'pending_approval' ? '#fffbeb' : '#f1f5f9',
                      color: grn.status === 'completed' ? '#059669' : grn.status === 'pending_approval' ? '#d97706' : '#64748b'
                    }}>
                      {grn.status === 'completed' ? 'APPROVED & POSTED' : grn.status === 'pending_approval' ? 'AWAITING APPROVAL' : grn.status || 'DRAFT'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
