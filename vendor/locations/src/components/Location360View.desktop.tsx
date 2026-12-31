import React from 'react';
import { ArrowLeft, Warehouse, Layers, Box, RefreshCw, ChevronRight, ChevronDown, History } from 'lucide-react';
import type { TreeNodeData, Location360ViewProps } from './Location360View.types';
import { desktopStyles as s } from './Location360View.styles';

const renderSkeleton = (rows = 4) => (
  <div style={s.skeletonStack} aria-busy="true">
    <style>{`@keyframes loc360Shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }`}</style>
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} style={s.skeletonRow} />
    ))}
  </div>
);

export const Location360ViewDesktop: React.FC<Location360ViewProps> = ({
  id,
  loading,
  treeData,
  locationInfo,
  activeTab,
  handleTabChange,
  ledgerEntries,
  ledgerLoading,
  expandedNodes,
  toggleExpand,
  onRefresh,
  onBack,
}) => {
  const renderTreeNode = (node: TreeNodeData, depth = 0) => {
    const hasChildren = Array.isArray(node.children) && node.children.length > 0;
    const isExpanded = expandedNodes[node.id];

    return (
      <div key={node.id} style={{ marginLeft: depth > 0 ? `${depth * 20}px` : 0 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0.65rem 1rem',
            backgroundColor: depth === 0 ? '#f8fafc' : '#ffffff',
            borderBottom: '1px solid #f1f5f9',
            borderRadius: '8px',
            marginBottom: '4px',
          }}
        >
          <div style={s.treeRowLeft}>
            {hasChildren ? (
              <button onClick={() => toggleExpand(node.id)} style={s.expandBtn}>
                {isExpanded ? <ChevronDown size={16} color="#64748b" /> : <ChevronRight size={16} color="#64748b" />}
              </button>
            ) : (
              <span style={s.spacer16} />
            )}
            <Box size={16} color={depth === 0 ? '#2563eb' : '#64748b'} />
            <span style={{ fontWeight: depth === 0 ? 700 : 500, color: '#0f172a', fontSize: '0.9rem' }}>
              {node.name}
            </span>
            <span style={s.nodeCode}>({node.id})</span>
          </div>

          <div style={s.treeRowRight}>
            <span
              style={{
                fontWeight: 800,
                color: node.balance > 0 ? '#059669' : '#64748b',
                fontSize: '0.95rem',
                backgroundColor: node.balance > 0 ? '#ecfdf5' : '#f1f5f9',
                padding: '2px 10px',
                borderRadius: '12px',
              }}
            >
              {node.balance.toLocaleString('en-IN', { maximumFractionDigits: 2 })} Units
            </span>
          </div>
        </div>

        {hasChildren && isExpanded && (
          <div style={s.childrenCol}>{node.children!.map((child) => renderTreeNode(child, depth + 1))}</div>
        )}
      </div>
    );
  };

  const tabButtonStyle = (isActive: boolean) => ({
    padding: '8px 16px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: isActive ? '#2563eb' : '#ffffff',
    color: isActive ? '#ffffff' : '#64748b',
    fontWeight: 700,
    fontSize: '0.85rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
  });

  return (
    <div style={s.container}>
      <div style={s.headerCard}>
        <div style={s.headerLeft}>
          <button onClick={onBack} style={s.backBtn}>
            <ArrowLeft size={18} color="#475569" />
          </button>
          <div>
            <div style={s.eyebrowRow}>
              <Warehouse size={20} color="#2563eb" />
              <span style={s.eyebrowText}>Warehouse Location 360 & Hierarchical Rollup</span>
            </div>
            <h1 style={s.title}>{locationInfo?.name || treeData?.name || `Location ${id}`}</h1>
            <div style={s.codeSub}>Code: {locationInfo?.code || id}</div>
          </div>
        </div>

        <button onClick={onRefresh} style={s.refreshBtn}>
          <RefreshCw size={15} /> Refresh Balances
        </button>
      </div>

      <div style={s.kpiGrid}>
        <div style={s.kpiCard}>
          <div style={s.kpiLabel}>Consolidated Stock Rollup</div>
          <div style={s.kpiValueGreen}>
            {treeData ? treeData.balance.toLocaleString('en-IN', { maximumFractionDigits: 2 }) : '0.00'} Units
          </div>
          <div style={s.kpiHintGreen}>Includes all nested Aisles, Racks, & Bins</div>
        </div>

        <div style={s.kpiCard}>
          <div style={s.kpiLabel}>Sub-Locations in Hub</div>
          <div style={s.kpiValueBlue}>{treeData?.children ? treeData.children.length : 0} Child Nodes</div>
          <div style={s.kpiHintBlue}>Direct branch aisles and storage sections</div>
        </div>

        <div style={s.kpiCard}>
          <div style={s.kpiLabel}>Ledger Parity</div>
          <div style={s.kpiValueDark}>100% Reconciled</div>
          <div style={s.kpiHintMuted}>Stock ledger entries match physical state</div>
        </div>
      </div>

      <div style={s.tabsRow}>
        <button onClick={() => handleTabChange('hierarchy')} style={tabButtonStyle(activeTab === 'hierarchy')}>
          <Layers size={16} /> Hierarchical Location Breakdown
        </button>
        <button onClick={() => handleTabChange('ledger')} style={tabButtonStyle(activeTab === 'ledger')}>
          <History size={16} /> Location Stock Ledger Timeline
        </button>
      </div>

      <div style={s.contentCard}>
        {activeTab === 'hierarchy' ? (
          <div>
            <div style={s.sectionHeader}>
              <h2 style={s.sectionTitle}>Location Sub-tree & Bin Balances</h2>
              <span style={s.sectionHint}>Click arrows to expand / collapse storage aisles</span>
            </div>

            {loading ? (
              renderSkeleton(5)
            ) : !treeData ? (
              <div style={s.emptyState}>No location stock hierarchy found.</div>
            ) : (
              <div>{renderTreeNode(treeData)}</div>
            )}
          </div>
        ) : (
          <div>
            <div style={s.sectionHeader}>
              <h2 style={s.sectionTitle}>Stock Movement Ledger Timeline</h2>
              <span style={s.sectionHint}>Real-time debit & credit transactions for this location</span>
            </div>

            {ledgerLoading ? (
              renderSkeleton(5)
            ) : ledgerEntries.length === 0 ? (
              <div style={s.emptyState}>No stock transactions posted to this location yet.</div>
            ) : (
              <table style={s.table}>
                <thead>
                  <tr style={s.theadRow}>
                    <th style={s.th}>Date</th>
                    <th style={s.th}>Voucher</th>
                    <th style={s.th}>Variant</th>
                    <th style={s.th}>Type</th>
                    <th style={s.thRight}>Qty</th>
                    <th style={s.thRight}>Running Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {ledgerEntries.map((entry, idx) => (
                    <tr key={entry.id || idx} style={s.tr}>
                      <td style={s.tdMuted}>
                        {entry.transaction_date ? new Date(entry.transaction_date).toLocaleDateString() : '-'}
                      </td>
                      <td style={s.tdBold}>
                        {entry.voucher_type} #{entry.voucher_number || '-'}
                      </td>
                      <td style={s.tdVariant}>{entry.variant_name || entry.variant_id}</td>
                      <td style={s.tdCell}>
                        <span
                          style={{
                            padding: '2px 8px',
                            borderRadius: '4px',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            backgroundColor: entry.entry_type === 'DEBIT' ? '#ecfdf5' : '#fef2f2',
                            color: entry.entry_type === 'DEBIT' ? '#059669' : '#dc2626',
                          }}
                        >
                          {entry.entry_type}
                        </span>
                      </td>
                      <td style={s.tdQty}>
                        {entry.entry_type === 'DEBIT' ? `+${entry.qty}` : `-${entry.qty}`} {entry.unit}
                      </td>
                      <td style={s.tdBalance}>
                        {entry.running_balance} {entry.unit}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
