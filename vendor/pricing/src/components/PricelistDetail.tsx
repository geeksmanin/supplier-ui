import React, { useState, useEffect } from 'react';
import { apiClient, useToast, Button } from '@geeksman/core-ui';
import { RuleCreateDrawer } from './RuleCreateDrawer';

interface Revision {
  id: number;
  pricelist_id: number;
  revision_number: number;
  status: string;
  activated_at: { Time: string; Valid: boolean } | null;
  created_at: string;
}

interface Rule {
  id: number;
  pricelist_revision_id: number;
  product_variant_id: { Int64: number; Valid: boolean };
  price_level: { String: string; Valid: boolean };
  price_type: string;
  unit_price: { Float64: number; Valid: boolean };
  markup_percent: { Float64: number; Valid: boolean };
  min_quantity: { Float64: number; Valid: boolean } | null;
  max_quantity: { Float64: number; Valid: boolean } | null;
  sequence: number;
  product_variant_name?: string;
  sku_code?: string;
}

interface PricelistDetailProps {
  pricelistId: number;
  onBack: () => void;
}

export const PricelistDetail: React.FC<PricelistDetailProps> = ({ pricelistId, onBack }) => {
  const { showToast } = useToast();
  const [pricelist, setPricelist] = useState<any>(null);
  const [revisions, setRevisions] = useState<Revision[]>([]);
  const [selectedRevisionId, setSelectedRevisionId] = useState<number | null>(null);
  const [rules, setRules] = useState<Rule[]>([]);
  const [loading, setLoading] = useState(false);
  const [rulesLoading, setRulesLoading] = useState(false);
  
  // Rule Drawer states
  const [isRuleDrawerOpen, setIsRuleDrawerOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<Rule | undefined>(undefined);

  const fetchPricelist = async () => {
    try {
      const res = await apiClient.get(`/pricing/pricelists/${pricelistId}`);
      if (res.data?.data) {
        setPricelist(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch pricelist:', err);
      showToast('Failed to load pricelist details', 'error');
    }
  };

  const fetchRevisions = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/pricing/pricelists/revisions', {
        params: { pricelist_id: pricelistId }
      });
      if (res.data?.data) {
        const revs = Array.isArray(res.data.data) ? res.data.data : [res.data.data];
        setRevisions(revs);
        
        // Auto-select active revision, otherwise first revision
        const active = revs.find((r: Revision) => r.status === 'ACTIVE');
        if (active) {
          setSelectedRevisionId(active.id);
        } else if (revs.length > 0) {
          setSelectedRevisionId(revs[0].id);
        }
      }
    } catch (err) {
      console.error('Failed to fetch revisions:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRules = async () => {
    if (!selectedRevisionId) return;
    setRulesLoading(true);
    try {
      const res = await apiClient.get('/pricing/pricelists/rules', {
        params: { pricelist_revision_id: selectedRevisionId }
      });
      if (res.data?.data) {
        const rulesData = Array.isArray(res.data.data) ? res.data.data : [res.data.data];
        // Enforce variant labels fetch (if possible)
        try {
          const varRes = await apiClient.get('/catalogue/variants', { params: { limit: 100 } });
          const variantMap = new Map(varRes.data?.data?.map((v: any) => [v.id, v]));
          rulesData.forEach((rule: any) => {
            const vId = rule.product_variant_id?.Int64;
            if (vId && variantMap.has(vId)) {
              const variant = variantMap.get(vId) as any;
              rule.product_variant_name = variant.name;
              rule.sku_code = variant.sku_code;
            }
          });
        } catch (e) {
          console.warn('Could not enrich variant labels', e);
        }
        setRules(rulesData);
      } else {
        setRules([]);
      }
    } catch (err) {
      console.error('Failed to fetch rules:', err);
    } finally {
      setRulesLoading(false);
    }
  };

  useEffect(() => {
    if (pricelistId) {
      fetchPricelist();
      fetchRevisions();
    }
  }, [pricelistId]);

  useEffect(() => {
    fetchRules();
  }, [selectedRevisionId]);

  const handleCreateDraftRevision = async () => {
    try {
      await apiClient.post('/pricing/pricelists/revisions', {
        pricelist_id: pricelistId
      });
      showToast('New draft revision created', 'success');
      fetchRevisions();
    } catch (err) {
      console.error(err);
      showToast('Failed to create draft revision', 'error');
    }
  };

  const handleActivateRevision = async (revId: number) => {
    try {
      await apiClient.post(`/pricing/pricelists/revisions/${revId}/activate`);
      showToast('Revision activated successfully', 'success');
      fetchRevisions();
    } catch (err) {
      console.error(err);
      showToast('Failed to activate revision', 'error');
    }
  };

  const handleDeleteRule = async (ruleId: number) => {
    if (!window.confirm('Are you sure you want to delete this pricing rule?')) return;
    try {
      await apiClient.delete(`/pricing/pricelists/rules/${ruleId}`);
      showToast('Rule deleted successfully', 'success');
      fetchRules();
    } catch (err) {
      console.error(err);
      showToast('Failed to delete rule', 'error');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return { bg: '#ecfdf5', color: '#047857' };
      case 'DRAFT': return { bg: '#fef3c7', color: '#d97706' };
      default: return { bg: '#f3f4f6', color: '#4b5563' };
    }
  };

  if (!pricelist) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading detail view...</div>;

  const selectedRev = revisions.find(r => r.id === selectedRevisionId);

  return (
    <div style={{ padding: '2rem', fontFamily: 'Inter, sans-serif' }}>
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
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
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
            <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>Loading rules...</div>
          ) : rules.length === 0 ? (
            <div style={{ padding: '4rem', textAlign: 'center', color: '#94a3b8', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
              No rules registered in this revision yet.
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #f1f5f9', color: '#475569' }}>
                    <th style={{ padding: '0.75rem 0.5rem', fontWeight: 600 }}>Variant</th>
                    <th style={{ padding: '0.75rem 0.5rem', fontWeight: 600 }}>SKU</th>
                    <th style={{ padding: '0.75rem 0.5rem', fontWeight: 600 }}>Price Level</th>
                    <th style={{ padding: '0.75rem 0.5rem', fontWeight: 600 }}>Price Type</th>
                    <th style={{ padding: '0.75rem 0.5rem', fontWeight: 600 }}>Price/Markup</th>
                    <th style={{ padding: '0.75rem 0.5rem', fontWeight: 600 }}>Qty bounds</th>
                    {selectedRev && selectedRev.status === 'DRAFT' && (
                      <th style={{ padding: '0.75rem 0.5rem', fontWeight: 600, textAlign: 'right' }}>Actions</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {rules.map((rule) => (
                    <tr key={rule.id} style={{ borderBottom: '1px solid #f1f5f9', color: '#1f2937' }}>
                      <td style={{ padding: '0.85rem 0.5rem', fontWeight: 500 }}>
                        {rule.product_variant_name || `Variant ID: ${rule.product_variant_id?.Int64}`}
                      </td>
                      <td style={{ padding: '0.85rem 0.5rem', color: '#64748b' }}>{rule.sku_code || '-'}</td>
                      <td style={{ padding: '0.85rem 0.5rem' }}>
                        <span style={{ backgroundColor: '#f1f5f9', padding: '0.2rem 0.4rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600 }}>
                          {rule.price_level?.String || 'Default'}
                        </span>
                      </td>
                      <td style={{ padding: '0.85rem 0.5rem', color: '#475569' }}>{rule.price_type}</td>
                      <td style={{ padding: '0.85rem 0.5rem', fontWeight: 600 }}>
                        {rule.price_type === 'FIXED' ? `$${rule.unit_price?.Float64}` : `+${rule.markup_percent?.Float64}%`}
                      </td>
                      <td style={{ padding: '0.85rem 0.5rem', color: '#64748b' }}>
                        {rule.min_quantity?.Valid || rule.max_quantity?.Valid 
                          ? `${rule.min_quantity?.Float64 || 0} - ${rule.max_quantity?.Float64 || '∞'}`
                          : 'Any Qty'
                        }
                      </td>
                      {selectedRev && selectedRev.status === 'DRAFT' && (
                        <td style={{ padding: '0.85rem 0.5rem', textAlign: 'right' }}>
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
                            onClick={() => handleDeleteRule(rule.id)}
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
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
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
                    transition: 'all 0.15s'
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
                      color: statusStyle.color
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
        isOpen={isRuleDrawerOpen}
        onClose={() => {
          setIsRuleDrawerOpen(false);
          setEditingRule(undefined);
        }}
        onSuccess={fetchRules}
        revisionId={selectedRevisionId || 0}
        editingRule={editingRule}
      />
    </div>
  );
};
