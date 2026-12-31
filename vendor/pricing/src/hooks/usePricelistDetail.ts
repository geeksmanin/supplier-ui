import { useState, useEffect, useCallback } from 'react';
import { apiClient, useToast } from '@geeksman/core-ui';
import { fetchCatalogueVariants } from '@geeksman/catalogue';
import type { Pricelist, PricelistRevision, PricelistRule } from '../components/PricelistList.types';

export function usePricelistDetail(pricelistId: number) {
  const { showToast } = useToast();
  const [pricelist, setPricelist] = useState<Pricelist | null>(null);
  const [revisions, setRevisions] = useState<PricelistRevision[]>([]);
  const [selectedRevisionId, setSelectedRevisionId] = useState<number | null>(null);
  const [rules, setRules] = useState<PricelistRule[]>([]);
  const [loading, setLoading] = useState(false);
  const [rulesLoading, setRulesLoading] = useState(false);

  const [isRuleDrawerOpen, setIsRuleDrawerOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<PricelistRule | undefined>(undefined);
  const [deleteConfirmRuleId, setDeleteConfirmRuleId] = useState<number | null>(null);

  const fetchPricelist = useCallback(async () => {
    try {
      const res = await apiClient.get(`/pricing/pricelists/${pricelistId}`);
      if (res.data?.data) {
        setPricelist(res.data.data);
      }
    } catch {
      showToast('Failed to load pricelist details', 'error');
    }
  }, [pricelistId, showToast]);

  const fetchRevisions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/pricing/pricelists/revisions', {
        params: { pricelist_id: pricelistId },
      });
      if (res.data?.data) {
        const revs: PricelistRevision[] = Array.isArray(res.data.data) ? res.data.data : [res.data.data];
        setRevisions(revs);

        const active = revs.find((r) => r.status === 'ACTIVE');
        if (active) {
          setSelectedRevisionId(active.id);
        } else if (revs.length > 0) {
          setSelectedRevisionId(revs[0].id);
        }
      }
    } catch {
      showToast('Failed to fetch revisions', 'error');
    } finally {
      setLoading(false);
    }
  }, [pricelistId, showToast]);

  const fetchRules = useCallback(async () => {
    if (!selectedRevisionId) return;
    setRulesLoading(true);
    try {
      const res = await apiClient.get('/pricing/pricelists/rules', {
        params: { pricelist_revision_id: selectedRevisionId },
      });
      if (res.data?.data) {
        const rulesData: PricelistRule[] = Array.isArray(res.data.data) ? res.data.data : [res.data.data];
        try {
          const varRes = await fetchCatalogueVariants({ limit: 100 });
          const variantsArray = varRes?.data || (Array.isArray(varRes) ? varRes : []);
          const variantMap = new Map<number, any>(
            Array.isArray(variantsArray) ? variantsArray.map((v: any) => [v.id, v]) : []
          );
          rulesData.forEach((rule) => {
            const vId = rule.product_variant_id?.Int64;
            if (vId && variantMap.has(vId)) {
              const variant = variantMap.get(vId);
              rule.product_variant_name = variant.name;
              rule.sku_code = variant.sku_code;
            }
          });
        } catch {
          // Variant enrichment is best-effort
        }
        setRules(rulesData);
      } else {
        setRules([]);
      }
    } catch {
      showToast('Failed to fetch rules', 'error');
    } finally {
      setRulesLoading(false);
    }
  }, [selectedRevisionId, showToast]);

  useEffect(() => {
    if (pricelistId) {
      fetchPricelist();
      fetchRevisions();
    }
  }, [pricelistId, fetchPricelist, fetchRevisions]);

  useEffect(() => {
    fetchRules();
  }, [fetchRules]);

  const handleCreateDraftRevision = useCallback(async () => {
    try {
      await apiClient.post('/pricing/pricelists/revisions', {
        pricelist_id: pricelistId,
      });
      showToast('New draft revision created', 'success');
      fetchRevisions();
    } catch {
      showToast('Failed to create draft revision', 'error');
    }
  }, [pricelistId, showToast, fetchRevisions]);

  const handleActivateRevision = useCallback(async (revId: number) => {
    try {
      await apiClient.post(`/pricing/pricelists/revisions/${revId}/activate`);
      showToast('Revision activated successfully', 'success');
      fetchRevisions();
    } catch {
      showToast('Failed to activate revision', 'error');
    }
  }, [showToast, fetchRevisions]);

  const requestDeleteRule = useCallback((ruleId: number) => {
    setDeleteConfirmRuleId(ruleId);
  }, []);

  const cancelDeleteRule = useCallback(() => {
    setDeleteConfirmRuleId(null);
  }, []);

  const confirmDeleteRule = useCallback(async () => {
    if (deleteConfirmRuleId === null) return;
    const ruleId = deleteConfirmRuleId;
    setDeleteConfirmRuleId(null);
    try {
      await apiClient.delete(`/pricing/pricelists/rules/${ruleId}`);
      showToast('Rule deleted successfully', 'success');
      fetchRules();
    } catch {
      showToast('Failed to delete rule', 'error');
    }
  }, [deleteConfirmRuleId, showToast, fetchRules]);

  return {
    pricelist,
    revisions,
    selectedRevisionId,
    setSelectedRevisionId,
    rules,
    loading,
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
  };
}
