import { useState, useEffect, useCallback } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { fetchHierarchicalStockBalance, fetchLiveStockLedgers } from '@geeksman/inventory';
import { fetchLocationById } from '../services/locationService';
import type { TreeNodeData, StockLedgerEntry, Location360ViewProps } from '../components/Location360View.types';

export function useLocation360(): Location360ViewProps {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [loading, setLoading] = useState(true);
  const [treeData, setTreeData] = useState<TreeNodeData | null>(null);
  const [locationInfo, setLocationInfo] = useState<any>(null);
  const initialTab = searchParams.get('tab') === 'ledger' ? 'ledger' : 'hierarchy';
  const [activeTab, setActiveTab] = useState<'hierarchy' | 'ledger'>(initialTab);
  const [ledgerEntries, setLedgerEntries] = useState<StockLedgerEntry[]>([]);
  const [ledgerLoading, setLedgerLoading] = useState(false);
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({});

  const handleTabChange = useCallback(
    (tab: 'hierarchy' | 'ledger') => {
      setActiveTab(tab);
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (tab === 'ledger') {
            next.set('tab', 'ledger');
          } else {
            next.delete('tab');
          }
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const loadHierarchyData = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const treeRes = await fetchHierarchicalStockBalance({ location_id: id });
      if (treeRes?.data?.data) {
        setTreeData(treeRes.data.data);
        setExpandedNodes((prev) => ({ ...prev, [id]: true }));
      }

      try {
        const locRes = await fetchLocationById(id);
        setLocationInfo(locRes?.data?.data || null);
      } catch {
        setLocationInfo({ id, name: treeRes?.data?.data?.name || `Location ${id}` });
      }
    } catch {
      // handled gracefully
    } finally {
      setLoading(false);
    }
  }, [id]);

  const loadLedgerTimeline = useCallback(async () => {
    if (!id) return;
    setLedgerLoading(true);
    try {
      const res = await fetchLiveStockLedgers({ location_id: id, category: 'LOCATIONS', limit: 50 });
      if (res?.data?.data) {
        const rawList = Array.isArray(res.data.data) ? res.data.data : res.data.data.entries || [];
        let runningBal = 0;
        const mapped: StockLedgerEntry[] = rawList.map((item: any, idx: number) => {
          const isDebit = String(item.entry_type || '').toUpperCase() === 'DEBIT';
          const qty = Number(item.quantity || item.qty || item.amount || 0);
          runningBal = isDebit ? runningBal + qty : runningBal - qty;
          return {
            id: item.id || idx + 1,
            transaction_date: item.created_at || item.transaction_date || new Date().toISOString(),
            voucher_type: item.target || item.voucher_type || 'STOCK_MOVEMENT',
            voucher_number: item.voucher_id ? String(item.voucher_id) : item.voucher_number,
            variant_id: item.variant_id || item.item_id || '',
            variant_name: item.metadata?.variant_name || item.variant_name || item.item_id || item.variant_id,
            entry_type: isDebit ? 'DEBIT' : 'CREDIT',
            qty,
            unit: item.metadata?.unit || item.unit || 'Nos',
            running_balance: runningBal,
            narration: item.metadata?.narration || item.narration || '',
          };
        });
        setLedgerEntries(mapped);
      }
    } catch {
      // handled gracefully
    } finally {
      setLedgerLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadHierarchyData();
  }, [loadHierarchyData]);

  useEffect(() => {
    if (activeTab === 'ledger') {
      loadLedgerTimeline();
    }
  }, [activeTab, loadLedgerTimeline]);

  const toggleExpand = useCallback((nodeId: string) => {
    setExpandedNodes((prev) => ({ ...prev, [nodeId]: !prev[nodeId] }));
  }, []);

  const onBack = useCallback(() => {
    navigate(-1);
  }, [navigate]);

  return {
    id: id || '',
    loading,
    treeData,
    locationInfo,
    activeTab,
    handleTabChange,
    ledgerEntries,
    ledgerLoading,
    expandedNodes,
    toggleExpand,
    onRefresh: loadHierarchyData,
    onBack,
  };
}
