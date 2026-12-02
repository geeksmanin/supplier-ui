import { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { apiClient } from '@geeksman/core-ui';
import { 
  usePurchaseInvoices, 
  PurchaseInvoice, 
  UnifiedVoucherPosting, 
  InvoiceSettlementSummary 
} from './usePurchaseInvoices';

export type VoucherLedgerTab = 'ALL' | 'STOCK' | 'PARTY' | 'TAX' | 'BRANCH';

export interface UsePurchaseInvoiceViewReturn {
  id: string;
  invoice: PurchaseInvoice | null;
  settlement: InvoiceSettlementSummary | null;
  postings: UnifiedVoucherPosting[];
  filteredPostings: UnifiedVoucherPosting[];
  stockMap: Record<string, number>;
  activeTab: VoucherLedgerTab;
  setActiveTab: (tab: VoucherLedgerTab) => void;
  loading: boolean;
  totalDebits: number;
  totalCredits: number;
  isBalanced: boolean;
  balanceDue: number;
  amountPaid: number;
  ledgerCounts: Record<VoucherLedgerTab, number>;
  isPaymentModalOpen: boolean;
  setIsPaymentModalOpen: (open: boolean) => void;
  confirmCancelOpen: boolean;
  setConfirmCancelOpen: (open: boolean) => void;
  handleBack: () => void;
  handleEdit: () => void;
  handleApprove: () => Promise<void>;
  handleCancel: () => Promise<void>;
  handlePaymentSuccess: () => void;
  refreshData: () => Promise<void>;
}

export function usePurchaseInvoiceView(): UsePurchaseInvoiceViewReturn {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const { 
    getInvoiceById, 
    getSettlementSummary, 
    getUnifiedPostings, 
    approveInvoice, 
    cancelInvoice 
  } = usePurchaseInvoices();

  const [invoice, setInvoice] = useState<PurchaseInvoice | null>(null);
  const [settlement, setSettlement] = useState<InvoiceSettlementSummary | null>(null);
  const [postings, setPostings] = useState<UnifiedVoucherPosting[]>([]);
  const [stockMap, setStockMap] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<VoucherLedgerTab>('ALL');
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState<boolean>(false);
  const [confirmCancelOpen, setConfirmCancelOpen] = useState<boolean>(false);

  const loadData = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const [inv, settle, post] = await Promise.all([
        getInvoiceById(id),
        getSettlementSummary(id),
        getUnifiedPostings(id),
      ]);
      setInvoice(inv);
      setSettlement(settle);
      setPostings(post || []);

      // Fetch authoritative live stock for invoice line items (Sub-item 3.1 & Comment #7101602005)
      const variantIds = Array.from(new Set(
        (inv?.lines || [])
          .map((l) => l.variant_id || l.product_id)
          .filter(Boolean)
      ));
      if (variantIds.length > 0) {
        const liveMap: Record<string, number> = {};
        await Promise.all(
          variantIds.map(async (vId) => {
            try {
              const bdRes = await apiClient
                .get('/inventory/stocks/breakdown', { params: { variant_id: vId } })
                .catch(() => null);
              const bd = bdRes?.data?.data || bdRes?.data;
              if (bd && (bd.total_stock !== undefined || bd.storage !== undefined)) {
                liveMap[String(vId)] = Number(bd.storage ?? bd.total_stock ?? 0);
              }
            } catch {
              // Ignore background stock fetch errors
            }
          })
        );
        setStockMap(liveMap);
      }
    } finally {
      setLoading(false);
    }
  }, [id, getInvoiceById, getSettlementSummary, getUnifiedPostings]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleBack = useCallback(() => {
    const qs = searchParams.toString();
    navigate(`/purchase-invoices${qs ? `?${qs}` : ''}`);
  }, [navigate, searchParams]);

  const handleEdit = useCallback(() => {
    const qs = searchParams.toString();
    navigate(`/purchase-invoices/${id}/edit${qs ? `?${qs}` : ''}`);
  }, [navigate, id, searchParams]);

  const handleApprove = useCallback(async () => {
    if (!id) return;
    await approveInvoice(id);
    await loadData();
  }, [id, approveInvoice, loadData]);

  const handleCancel = useCallback(async () => {
    if (!id) return;
    await cancelInvoice(id);
    setConfirmCancelOpen(false);
    await loadData();
  }, [id, cancelInvoice, loadData]);

  const handlePaymentSuccess = useCallback(() => {
    loadData();
  }, [loadData]);

  const ledgerCounts = useMemo<Record<VoucherLedgerTab, number>>(() => {
    const counts: Record<VoucherLedgerTab, number> = {
      ALL: postings.length,
      STOCK: 0,
      PARTY: 0,
      TAX: 0,
      BRANCH: 0,
    };
    for (const p of postings) {
      const target = (p.ledger_target || '').toUpperCase();
      if (target === 'LOCATION_BIN' || target === 'SUPPLIER' || target === 'PO_INCOMING' || target === 'STOCK') {
        counts.STOCK++;
      } else if (target === 'PARTY_LEDGER' || target === 'PAYABLE') {
        counts.PARTY++;
      } else if (target === 'TAX_LEDGER' || target === 'INPUT_TAX' || target === 'TAX') {
        counts.TAX++;
      } else if (target === 'BRANCH_LEDGER' || target === 'EXPENSE' || target === 'ROUND_OFF') {
        counts.BRANCH++;
      }
    }
    return counts;
  }, [postings]);

  const filteredPostings = useMemo(() => {
    if (activeTab === 'ALL') return postings;
    return postings.filter((p) => {
      const target = (p.ledger_target || '').toUpperCase();
      if (activeTab === 'STOCK') {
        return target === 'LOCATION_BIN' || target === 'SUPPLIER' || target === 'PO_INCOMING' || target === 'STOCK';
      }
      if (activeTab === 'PARTY') {
        return target === 'PARTY_LEDGER' || target === 'PAYABLE';
      }
      if (activeTab === 'TAX') {
        return target === 'TAX_LEDGER' || target === 'INPUT_TAX' || target === 'TAX';
      }
      if (activeTab === 'BRANCH') {
        return target === 'BRANCH_LEDGER' || target === 'EXPENSE' || target === 'ROUND_OFF';
      }
      return true;
    });
  }, [postings, activeTab]);

  const totalDebits = useMemo(() => {
    return filteredPostings
      .filter((p) => p.entry_type === 'DEBIT')
      .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  }, [filteredPostings]);

  const totalCredits = useMemo(() => {
    return filteredPostings
      .filter((p) => p.entry_type === 'CREDIT')
      .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  }, [filteredPostings]);

  const isBalanced = useMemo(() => {
    return Math.abs(totalDebits - totalCredits) < 0.01;
  }, [totalDebits, totalCredits]);

  const totalAmount = invoice?.total_amount ?? 0;
  const amountPaid = settlement?.paid_amount ?? invoice?.paid_amount ?? 0;
  const balanceDue = settlement?.balance_amount ?? (totalAmount - amountPaid);

  return {
    id: id || '',
    invoice,
    settlement,
    postings,
    filteredPostings,
    stockMap,
    activeTab,
    setActiveTab,
    loading,
    totalDebits,
    totalCredits,
    isBalanced,
    balanceDue,
    amountPaid,
    ledgerCounts,
    isPaymentModalOpen,
    setIsPaymentModalOpen,
    confirmCancelOpen,
    setConfirmCancelOpen,
    handleBack,
    handleEdit,
    handleApprove,
    handleCancel,
    handlePaymentSuccess,
    refreshData: loadData,
  };
}
