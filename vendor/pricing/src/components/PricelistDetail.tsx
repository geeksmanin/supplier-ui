import React from 'react';
import { Button, ConfirmModal } from '@geeksman/core-ui';
import { RuleCreateDrawer } from './RuleCreateDrawer';
import { usePricelistDetail } from '../hooks/usePricelistDetail';

interface PricelistDetailProps {
  pricelistId: number;
  onBack: () => void;
}

const panelCardStyle: React.CSSProperties = {
  backgroundColor: '#ffffff',
  borderRadius: '12px',
  border: '1px solid #e2e8f0',
  padding: '1.5rem',
  boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
};

const thStyle: React.CSSProperties = { padding: '0.75rem 0.5rem', fontWeight: 600 };
const tdStyle: React.CSSProperties = { padding: '0.85rem 0.5rem' };
const tdMutedStyle: React.CSSProperties = { padding: '0.85rem 0.5rem', color: '#64748b' };

const ShimmerBlock: React.FC<{ width?: string; height?: string }> = ({ width = '100%', height = '16px' }) => (
  <div
    style={{
      width,
      height,
      borderRadius: '6px',
      background: 'linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%)',
      backgroundSize: '200% 100%',
      animation: 'pricelist-detail-shimmer 1.5s infinite linear',
    }}
  />
);

export const PricelistDetail: React.FC<PricelistDetailProps> = ({ pricelistId, onBack }) => {
  const {
    pricelist,
    revisions,
    selectedRevisionId,
    setSelectedRevisionId,
    rules,
    rulesLoading,
    isRuleDrawerOpen,
    setIsRuleDrawerOpen,
    editingRule,
    setEditingRule,
    deleteConfirmRuleId,
    fetchRules,
    handleCreateDraftRevision,
    handleActivateRevision,
    requestDeleteRule,
    cancelDeleteRule,
    confirmDeleteRule,
  } = usePricelistDetail(pricelistId);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return { bg: '#ecfdf5', color: '#047857' };
      case 'DRAFT': return { bg: '#fef3c7', color: '#d97706' };
      default: return { bg: '#f3f4f6', color: '#4b5563' };
    }
  };

  if (!pricelist) {
    return (
      <div style={{ padding: '2rem', fontFamily: 'Inter, sans-serif' }}>
        <style dangerouslySetInnerHTML={{ __html: `@keyframes pricelist-detail-shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }` }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', width: '40%' }}>
            <ShimmerBlock width="70%" height="26px" />
            <ShimmerBlock width="45%" height="14px" />
          </div>
          <ShimmerBlock width="180px" height="36px" />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '3fr 1fr', gap: '2rem' }}>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {[0, 1, 2, 3].map((idx) => (
              <ShimmerBlock key={`detail-skeleton-${idx}`} width="100%" height="38px" />
            ))}
          </div>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {[0, 1, 2].map((idx) => (
              <ShimmerBlock key={`rev-skeleton-${idx}`} width="100%" height="64px" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const selectedRev = revisions.find((r) => r.id === selectedRevisionId);

  return (
    <div style={{ padding: '2rem', fontFamily: 'Inter, sans-serif' }}>
      <style dangerouslySetInnerHTML={{ __html: `@keyframes pricelist-detail-shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }` }} />

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button
            onClick={onBack}
            style={{ background: 'none', border: 'none', fontSize: '1.25rem', cursor: 'pointer', color: '#64748b' }}
          >
            &larr; Back
          </button>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
              {pricelist.name} <span style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: 500 }}>({pricelist.pricelist_code})</span>
            </h1>
            <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0.2rem 0 0 0' }}>
              Type: <strong>{pricelist.type}</strong> | Priority: <strong>{pricelist.priority}</strong>
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Button onClick={handleCreateDraftRevision} variant="secondary">
            + Create Draft Revision
          </Button>
          {selectedRev && selectedRev.status === 'DRAFT' && (
            <Button onClick={() => handleActivateRevision(selectedRev.id)} variant="primary">
              Approve & Activate
            </Button>
          )}
        </div>
      </div>

      {/* Main Content Panels */}
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 1fr', gap: '2rem' }}>
        {/* Left Panel: Rules Table */}
        <div style={panelCardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#1f2937' }}>
              Revision Pricing Rules
            </h3>
            {selectedRev && selectedRev.status === 'DRAFT' && (
              <Button
                onClick={() => {
                  setEditingRule(undefined);
                  setIsRuleDrawerOpen(true);
                }}
                variant="primary"
              >
                + Add Rule
              </Button>
            )}
          </div>

          {rulesLoading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '1rem 0' }}>
              {[0, 1, 2, 3].map((idx) => (
                <ShimmerBlock key={`rules-skeleton-${idx}`} width="100%" height="36px" />
              ))}
            </div>
          ) : rules.length === 0 ? (
            <div style={{ padding: '4rem', textAlign: 'center', color: '#94a3b8', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
              No rules registered in this revision yet.
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #f1f5f9', color: '#475569' }}>
                    <th style={thStyle}>Variant</th>
                    <th style={thStyle}>SKU</th>
                    <th style={thStyle}>Price Level</th>
                    <th style={thStyle}>Price Type</th>
                    <th style={thStyle}>Price/Markup</th>
                    <th style={thStyle}>Qty bounds</th>
                    {selectedRev && selectedRev.status === 'DRAFT' && (
                      <th style={{ ...thStyle, textAlign: 'right' }}>Actions</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {rules.map((rule) => (
                    <tr key={rule.id} style={{ borderBottom: '1px solid #f1f5f9', color: '#1f2937' }}>
                      <td style={{ ...tdStyle, fontWeight: 500 }}>
                        {rule.product_variant_name || `Variant ID: ${rule.product_variant_id?.Int64}`}
                      </td>
                      <td style={tdMutedStyle}>{rule.sku_code || '-'}</td>
                      <td style={tdStyle}>
                        <span style={{ backgroundColor: '#f1f5f9', padding: '0.2rem 0.4rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600 }}>
                          {rule.price_level?.String || 'Default'}
                        </span>
                      </td>
                      <td style={{ ...tdStyle, color: '#475569' }}>{rule.price_type}</td>
                      <td style={{ ...tdStyle, fontWeight: 600 }}>
                        {rule.price_type === 'FIXED' ? `$${rule.unit_price?.Float64}` : `+${rule.markup_percent?.Float64}%`}
                      </td>
                      <td style={tdMutedStyle}>
                        {rule.min_quantity?.Valid || rule.max_quantity?.Valid
                          ? `${rule.min_quantity?.Float64 || 0} - ${rule.max_quantity?.Float64 || '∞'}`
                          : 'Any Qty'
                        }
                      </td>
                      {selectedRev && selectedRev.status === 'DRAFT' && (
                        <td style={{ ...tdStyle, textAlign: 'right' }}>
                          <button
                            onClick={() => {
                              setEditingRule(rule);
                              setIsRuleDrawerOpen(true);
                            }}
                            style={{ background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer', marginRight: '0.75rem', fontWeight: 500 }}
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => requestDeleteRule(rule.id)}
                            style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', fontWeight: 500 }}
                          >
                            Delete
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Panel: Revisions Timeline */}
        <div style={panelCardStyle}>
          <h3 style={{ margin: '0 0 1.25rem 0', fontSize: '1.1rem', fontWeight: 700, color: '#1f2937' }}>
            Revision History
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {revisions.map((rev) => {
              const isActive = rev.id === selectedRevisionId;
              const statusStyle = getStatusColor(rev.status);

              return (
                <div
                  key={rev.id}
                  onClick={() => setSelectedRevisionId(rev.id)}
                  style={{
                    padding: '1rem',
                    borderRadius: '10px',
                    border: `1.5px solid ${isActive ? '#2563eb' : '#e2e8f0'}`,
                    backgroundColor: isActive ? '#f8fafc' : '#ffffff',
                    cursor: 'pointer',
                    transition: 'all 0.15s',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.9rem', color: '#1f2937' }}>
                      Rev #{rev.revision_number}
                    </span>
                    <span style={{
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      padding: '0.2rem 0.5rem',
                      borderRadius: '4px',
                      backgroundColor: statusStyle.bg,
                      color: statusStyle.color,
                    }}>
                      {rev.status}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                    Created: {new Date(rev.created_at).toLocaleDateString()}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <RuleCreateDrawer
        key={editingRule?.id ?? (isRuleDrawerOpen ? 'new' : 'closed')}
        isOpen={isRuleDrawerOpen}
        onClose={() => {
          setIsRuleDrawerOpen(false);
          setEditingRule(undefined);
        }}
        onSuccess={fetchRules}
        revisionId={selectedRevisionId || 0}
        editingRule={editingRule}
      />

      <ConfirmModal
        key={deleteConfirmRuleId ?? 'confirm-closed'}
        isOpen={deleteConfirmRuleId !== null}
        title="Delete Pricing Rule"
        message="Are you sure you want to delete this pricing rule?"
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        onConfirm={confirmDeleteRule}
        onCancel={cancelDeleteRule}
      />
    </div>
  );
};
