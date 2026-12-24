import React from 'react';
import { Package, ArrowDownLeft, ArrowUpRight, Layers } from 'lucide-react';
import { StockSummaryKPIs } from './StockLedgerView.types';

export interface StockLedgerKPIStripProps {
  kpis: StockSummaryKPIs;
  variant?: 'desktop' | 'mobile';
}

export const StockLedgerKPIStrip: React.FC<StockLedgerKPIStripProps> = ({
  kpis,
  variant = 'desktop',
}) => {
  const unitSuffix = kpis.unitLabel ? ` ${kpis.unitLabel}` : '';

  if (variant === 'mobile') {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', padding: '10px 12px', border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Total On-Hand</div>
          <div style={{ fontSize: '1.15rem', fontWeight: '700', color: '#0f172a' }}>
            {kpis.totalStock.toLocaleString()}{unitSuffix}
          </div>
        </div>
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', padding: '10px 12px', border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Active Batches</div>
          <div style={{ fontSize: '1.15rem', fontWeight: '700', color: '#0f172a' }}>{kpis.activeBatches}</div>
        </div>
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', padding: '10px 12px', border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Total Inward</div>
          <div style={{ fontSize: '1.15rem', fontWeight: '700', color: '#16a34a' }}>
            +{kpis.totalInward.toLocaleString()}{unitSuffix}
          </div>
        </div>
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', padding: '10px 12px', border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Total Outward</div>
          <div style={{ fontSize: '1.15rem', fontWeight: '700', color: '#d97706' }}>
            -{kpis.totalOutward.toLocaleString()}{unitSuffix}
          </div>
        </div>
      </div>
    );
  }

  if (kpis.totalStock <= 0 && kpis.totalInward <= 0 && kpis.totalOutward <= 0) {
    return null;
  }

  const stats = [
    { label: 'On-Hand', value: `${kpis.totalStock.toLocaleString()}${unitSuffix}`, color: '#2563eb', bg: '#eff6ff', icon: <Package size={14} color="#2563eb" /> },
    { label: 'Inward', value: `+${kpis.totalInward.toLocaleString()}${unitSuffix}`, color: '#16a34a', bg: '#f0fdf4', icon: <ArrowDownLeft size={14} color="#16a34a" /> },
    { label: 'Outward', value: `-${kpis.totalOutward.toLocaleString()}${unitSuffix}`, color: '#d97706', bg: '#fffbeb', icon: <ArrowUpRight size={14} color="#d97706" /> },
    { label: 'Batches', value: `${kpis.activeBatches} Active`, color: '#7c3aed', bg: '#f5f3ff', icon: <Layers size={14} color="#7c3aed" /> },
  ];

  return (
    <div style={{ display: 'flex', alignItems: 'center', backgroundColor: '#ffffff', borderRadius: '10px', border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 1px 2px rgba(0,0,0,0.02)' }}>
      {stats.map((stat, i) => (
        <div key={stat.label} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.65rem 1rem', borderRight: i < 3 ? '1px solid #e2e8f0' : 'none' }}>
          <div style={{ width: '28px', height: '28px', borderRadius: '7px', backgroundColor: stat.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            {stat.icon}
          </div>
          <div>
            <div style={{ fontSize: '0.65rem', color: '#94a3b8', fontWeight: '500', letterSpacing: '0.04em', textTransform: 'uppercase' }}>{stat.label}</div>
            <div style={{ fontSize: '0.92rem', fontWeight: '700', color: stat.color, whiteSpace: 'nowrap' }}>{stat.value}</div>
          </div>
        </div>
      ))}
    </div>
  );
};
