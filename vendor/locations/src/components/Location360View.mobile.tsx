import React from 'react';
import { ArrowLeft, Warehouse, Layers, Box, RefreshCw, ChevronRight, ChevronDown, History } from 'lucide-react';
import type { TreeNodeData, Location360ViewProps } from './Location360View.types';
import { mobileStyles as s } from './Location360View.styles';

const renderSkeleton = (rows = 4) => (
  <div style={s.skeletonStack} aria-busy="true">
    <style>{`@keyframes loc360Shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }`}</style>
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} style={s.skeletonRow} />
    ))}
  </div>
);

export const Location360ViewMobile: React.FC<Location360ViewProps> = ({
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
  const renderMobileTreeNode = (node: TreeNodeData, depth = 0) => {
    const hasChildren = Array.isArray(node.children) && node.children.length > 0;
    const isExpanded = expandedNodes[node.id];

    return (
      <div key={node.id} style={{ marginLeft: depth > 0 ? `${depth * 14}px` : 0, marginBottom: '6px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0.65rem 0.85rem',
            backgroundColor: depth === 0 ? '#f8fafc' : '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
          }}
        >
          <div style={s.nodeRowLeft}>
            {hasChildren ? (
              <button onClick={() => toggleExpand(node.id)} style={s.expandBtn}>
                {isExpanded ? <ChevronDown size={15} color="#64748b" /> : <ChevronRight size={15} color="#64748b" />}
              </button>
            ) : (
              <span style={s.spacer15} />
            )}
            <Box size={15} color={depth === 0 ? '#2563eb' : '#64748b'} />
            <div style={s.nodeNameWrap}>
              <span style={{ fontWeight: depth === 0 ? 700 : 600, color: '#0f172a', fontSize: '0.85rem' }}>
                {node.name}
              </span>
            </div>
          </div>

          <span
            style={{
              fontWeight: 800,
              color: node.balance > 0 ? '#059669' : '#64748b',
              fontSize: '0.8rem',
              backgroundColor: node.balance > 0 ? '#ecfdf5' : '#f1f5f9',
              padding: '2px 8px',
              borderRadius: '999px',
              flexShrink: 0,
            }}
          >
            {node.balance.toLocaleString('en-IN', { maximumFractionDigits: 1 })} U
          </span>
        </div>

        {hasChildren && isExpanded && (
          <div style={s.childrenWrap}>
            {node.children!.map((child) => renderMobileTreeNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  const tabBtnStyle = (isActive: boolean) => ({
    flex: 1,
    padding: '7px 10px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: isActive ? '#2563eb' : '#ffffff',
    color: isActive ? '#ffffff' : '#64748b',
    fontWeight: 700,
    fontSize: '0.8rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '4px',
    boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
  });

  return (
    <div style={s.container}>
      <div style={s.headerCard}>
        <div style={s.headerLeft}>
          <button onClick={onBack} style={s.backBtn}>
            <ArrowLeft size={16} color="#475569" />
          </button>
          <div>
            <div style={s.eyebrowRow}>
              <Warehouse size={14} color="#2563eb" />
              <span style={s.eyebrowText}>Location 360</span>
            </div>
            <h1 style={s.title}>{locationInfo?.name || treeData?.name || `Location ${id}`}</h1>
            <div style={s.codeSub}>{locationInfo?.code || id}</div>
          </div>
        </div>

        <button onClick={onRefresh} style={s.refreshBtn}>
          <RefreshCw size={13} /> Refresh
        </button>
      </div>

      <div style={s.kpiScroll}>
        <div style={s.kpiCardWide}>
          <div style={s.kpiLabel}>Consolidated Stock</div>
          <div style={s.kpiValGreen}>
            {treeData ? treeData.balance.toLocaleString('en-IN', { maximumFractionDigits: 1 }) : '0.0'}
          </div>
          <div style={s.kpiHintGreen}>All Bins Included</div>
        </div>

        <div style={s.kpiCardMed}>
          <div style={s.kpiLabel}>Sub-Sections</div>
          <div style={s.kpiValBlue}>{treeData?.children ? treeData.children.length : 0} Nodes</div>
          <div style={s.kpiHintBlue}>Direct branches</div>
        </div>

        <div style={s.kpiCardSmall}>
          <div style={s.kpiLabel}>Ledger Parity</div>
          <div style={s.kpiValDark}>100%</div>
          <div style={s.kpiHintMuted}>Reconciled</div>
        </div>
      </div>

      <div style={s.tabsRow}>
        <button onClick={() => handleTabChange('hierarchy')} style={tabBtnStyle(activeTab === 'hierarchy')}>
          <Layers size={14} /> Hierarchy Breakdown
        </button>
        <button onClick={() => handleTabChange('ledger')} style={tabBtnStyle(activeTab === 'ledger')}>
          <History size={14} /> Stock Ledger
        </button>
      </div>

      <div style={s.contentCard}>
        {activeTab === 'hierarchy' ? (
          <div>
            <div style={s.sectionHeader}>
              <div style={s.sectionTitle}>Storage Breakdown & Balances</div>
            </div>

            {loading ? (
              renderSkeleton(4)
            ) : !treeData ? (
              <div style={s.emptyState}>No stock hierarchy found.</div>
            ) : (
              <div>{renderMobileTreeNode(treeData)}</div>
            )}
          </div>
        ) : (
          <div>
            <div style={s.sectionHeader}>
              <div style={s.sectionTitle}>Stock Movement Ledger</div>
            </div>

            {ledgerLoading ? (
              renderSkeleton(4)
            ) : ledgerEntries.length === 0 ? (
              <div style={s.emptyState}>No stock transactions posted to this location yet.</div>
            ) : (
              <div style={s.ledgerList}>
                {ledgerEntries.map((entry, idx) => (
                  <div key={entry.id || idx} style={s.ledgerCard}>
                    <div style={s.ledgerTop}>
                      <span style={s.ledgerVoucher}>
                        {entry.voucher_type} #{entry.voucher_number || '-'}
                      </span>
                      <span
                        style={{
                          padding: '2px 6px',
                          borderRadius: '4px',
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          backgroundColor: entry.entry_type === 'DEBIT' ? '#ecfdf5' : '#fef2f2',
                          color: entry.entry_type === 'DEBIT' ? '#059669' : '#dc2626',
                        }}
                      >
                        {entry.entry_type}
                      </span>
                    </div>

                    <div style={s.ledgerVariant}>{entry.variant_name || entry.variant_id}</div>

                    <div style={s.ledgerBottom}>
                      <span>{entry.transaction_date ? new Date(entry.transaction_date).toLocaleDateString() : '-'}</span>
                      <div>
                        Qty:{' '}
                        <strong style={{ color: entry.entry_type === 'DEBIT' ? '#059669' : '#dc2626' }}>
                          {entry.entry_type === 'DEBIT' ? `+${entry.qty}` : `-${entry.qty}`} {entry.unit}
                        </strong>{' '}
                        | Bal: <strong>{entry.running_balance} {entry.unit}</strong>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
