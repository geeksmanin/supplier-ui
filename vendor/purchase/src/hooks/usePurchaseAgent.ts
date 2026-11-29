import { useState, useEffect, useCallback, useMemo } from 'react';
import { useToast, useBranch, extractStateCode, getStateNameFromGstin } from '@geeksman/core-ui';
import { useOrganisations } from '@geeksman/contacts';
import { PurchaseInvoice, usePurchaseInvoices } from './usePurchaseInvoices';
import { PurchaseOrder, usePurchaseOrders } from './usePurchaseOrders';

export type PurchaseDocType = 'desk' | 'orders' | 'invoices';
export type PurchaseStatusFilter = 'ALL' | 'DRAFT' | 'APPROVED' | 'RECEIVED' | 'CANCELLED';

export interface PurchaseAgentDoc {
  id: string;
  docType: 'PO' | 'INVOICE';
  docNumber: string;
  vendorInvoiceNumber?: string;
  supplierName: string;
  supplierId: string;
  supplierGstin?: string;
  supplierState?: string;
  date: string;
  status: string;
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  isInterState?: boolean;
  linesCount?: number;
  notes?: string;
  original: any;
}

export interface PurchaseTimelineEvent {
  id: string;
  docNumber: string;
  docType: 'PO' | 'INVOICE';
  timestamp: string;
  title: string;
  description: string;
  eventType: 'CREATED' | 'APPROVED' | 'ARRIVED' | 'INVOICED' | 'STOCK_IN' | 'CANCELLED';
  statusBadge: string;
  amount?: number;
}

function toPurchaseAgentDoc(
  created: any,
  docType: 'PO' | 'INVOICE',
  companyState: string,
  fallbackPayload?: any
): PurchaseAgentDoc {
  const supplierGstin = (created as any)?.supplier_gstin || (created as any)?.supplier_tax_number || (created as any)?.supplierGstin || (created as any)?.gstin || fallbackPayload?.supplier_gstin || '';
  const supplierState = getStateNameFromGstin(supplierGstin);
  const supplierStateCode = extractStateCode(supplierGstin);
  const isInterState = Boolean(companyState && supplierStateCode && companyState !== supplierStateCode);

  const totalAmount = Number(created?.total_amount || fallbackPayload?.total_amount || 0);
  let taxAmount = Number((created as any)?.tax_amount || fallbackPayload?.tax_amount || 0);
  if (taxAmount === 0 && Array.isArray(created?.lines)) {
    taxAmount = created.lines.reduce((sum: number, line: any) => sum + Number(line.tax_amount || 0), 0);
  }
  taxAmount = +taxAmount.toFixed(2);
  const subtotal = (created as any)?.subtotal ? Number((created as any).subtotal) : (taxAmount > 0 ? +(totalAmount - taxAmount).toFixed(2) : totalAmount);

  const rawLines = Array.isArray(created?.lines) && created.lines.length > 0
    ? created.lines
    : Array.isArray(created?.items) && created.items.length > 0
      ? created.items
      : Array.isArray(fallbackPayload?.items)
        ? fallbackPayload.items
        : [];

  const normalizedLines = rawLines.map((it: any) => ({
    ...it,
    item_name: it.item_name || it.variant_name || it.product_name || 'Standard Line',
    quantity: it.quantity || it.ordered_quantity || 1,
    unit_price: it.unit_price || it.unit_cost || it.rate || 0,
    line_total: it.line_total || ((it.quantity || it.ordered_quantity || 1) * (it.unit_price || it.unit_cost || 0)),
  }));

  const origObj = created || fallbackPayload || {};

  return {
    id: String(created?.id || Date.now()),
    docType,
    docNumber: docType === 'PO' ? (created?.purchase_order_number || fallbackPayload?.purchase_order_number || `PO-${created?.id || Date.now()}`) : (created?.document_number || fallbackPayload?.vendor_invoice_number || `INV-${created?.id || Date.now()}`),
    vendorInvoiceNumber: created?.vendor_invoice_number || (created as any)?.vendorInvoiceNumber || fallbackPayload?.vendor_invoice_number || '',
    supplierName: created?.supplier_name || fallbackPayload?.supplier_name || `Supplier #${created?.supplier_id || fallbackPayload?.supplier_id}`,
    supplierId: String(created?.supplier_id || fallbackPayload?.supplier_id),
    supplierGstin,
    supplierState,
    date: created?.order_date || created?.document_date || created?.created_at || new Date().toISOString(),
    status: (created?.status || 'DRAFT').toUpperCase(),
    subtotal,
    taxAmount,
    totalAmount,
    isInterState,
    linesCount: normalizedLines.length,
    notes: created?.notes || fallbackPayload?.notes || '',
    original: {
      ...origObj,
      lines: normalizedLines,
    },
  };
}

export function isDocCancellable(doc: { docType: 'PO' | 'INVOICE'; status: string } | null | undefined): boolean {
  if (!doc || !doc.status) return false;
  const status = doc.status.toUpperCase();
  if (['CANCELLED', 'VOID'].includes(status)) return false;
  if (doc.docType === 'PO') {
    return !['RECEIVED', 'FULLY_RECEIVED', 'FULFILLED', 'CLOSED', 'COMPLETED'].includes(status);
  }
  if (doc.docType === 'INVOICE') {
    return !['CONFIRMED', 'APPROVED', 'PAID', 'PARTIALLY_PAID', 'POSTED'].includes(status);
  }
  return false;
}

export function usePurchaseAgent() {
  const { showToast } = useToast();
  const { activeBranchDetails } = useBranch();
  const companyGstin = useMemo(() => {
    return activeBranchDetails?.gstin || (typeof window !== 'undefined' ? (localStorage.getItem('company_gstin') || localStorage.getItem('branch_gstin') || '') : '');
  }, [activeBranchDetails?.gstin]);
  const companyState = useMemo(() => extractStateCode(companyGstin), [companyGstin]);

  const { getOrganisationById } = useOrganisations({ autoFetch: false });

  const {
    fetchOrders: fetchOrdersAPI,
    createOrder: createOrderAPI,
    approveOrder: approveOrderAPI,
    receiveOrder: receiveOrderAPI,
    directArriveOrder: directArriveOrderAPI,
    cancelOrder: cancelOrderAPI,
  } = usePurchaseOrders();

  const {
    fetchInvoices: fetchInvoicesAPI,
    createInvoice: createInvoiceAPI,
    approveInvoice: approveInvoiceAPI,
    cancelInvoice: cancelInvoiceAPI,
  } = usePurchaseInvoices();

  const [activeTab, setActiveTab] = useState<PurchaseDocType>('desk');
  const [statusFilter, setStatusFilter] = useState<PurchaseStatusFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedDoc, setSelectedDoc] = useState<PurchaseAgentDoc | null>(null);

  const [rawOrders, setRawOrders] = useState<PurchaseOrder[]>([]);
  const [rawInvoices, setRawInvoices] = useState<PurchaseInvoice[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch Purchase Orders via canonical usePurchaseOrders hook
  const fetchOrders = useCallback(async () => {
    try {
      const res = await fetchOrdersAPI({ limit: 100, page: 1 });
      const items = res?.data || [];
      setRawOrders(Array.isArray(items) ? items : []);
    } catch (err: any) {
      console.warn('Failed to load purchase orders:', err);
    }
  }, [fetchOrdersAPI]);

  // Fetch Purchase Invoices via canonical usePurchaseInvoices hook
  const fetchInvoices = useCallback(async () => {
    try {
      const res = await fetchInvoicesAPI({ limit: 100, page: 1 });
      const items = res?.data || [];
      setRawInvoices(Array.isArray(items) ? items : []);
    } catch (err: any) {
      console.warn('Failed to load purchase invoices:', err);
    }
  }, [fetchInvoicesAPI]);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await Promise.all([fetchOrders(), fetchInvoices()]);
    } catch (err: any) {
      setError(err?.message || 'Failed to refresh purchase data');
    } finally {
      setLoading(false);
    }
  }, [fetchOrders, fetchInvoices]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Normalized document lists
  const normalizedOrders: PurchaseAgentDoc[] = useMemo(() => {
    return rawOrders.map((po) => {
      const supplierGstin = (po as any).supplier_gstin || (po as any).supplier_tax_number || (po as any).supplierGstin || (po as any).gstin || '';
      const supplierState = getStateNameFromGstin(supplierGstin);
      const supplierStateCode = extractStateCode(supplierGstin);
      const isInterState = Boolean(companyState && supplierStateCode && companyState !== supplierStateCode);

      const totalAmount = Number(po.total_amount || 0);
      let taxAmount = Number((po as any).tax_amount || 0);
      if (taxAmount === 0 && Array.isArray(po.lines)) {
        taxAmount = po.lines.reduce((sum, line) => sum + Number(line.tax_amount || 0), 0);
      }
      taxAmount = +taxAmount.toFixed(2);
      const subtotal = taxAmount > 0 ? +(totalAmount - taxAmount).toFixed(2) : totalAmount;

      return {
        id: String(po.id),
        docType: 'PO' as const,
        docNumber: po.purchase_order_number || `PO-${po.id}`,
        supplierName: po.supplier_name || `Supplier #${po.supplier_id}`,
        supplierId: String(po.supplier_id),
        supplierGstin,
        supplierState,
        date: po.order_date || po.created_at || new Date().toISOString(),
        status: (po.status || 'DRAFT').toUpperCase(),
        subtotal,
        taxAmount,
        totalAmount,
        isInterState,
        linesCount: po.lines?.length || 0,
        notes: po.notes || '',
        original: po,
      };
    });
  }, [rawOrders, companyState]);

  const normalizedInvoices: PurchaseAgentDoc[] = useMemo(() => {
    return rawInvoices.map((inv) => {
      const supplierGstin = (inv as any).supplier_gstin || (inv as any).supplier_tax_number || (inv as any).supplierGstin || (inv as any).gstin || '';
      const supplierState = getStateNameFromGstin(supplierGstin);
      const supplierStateCode = extractStateCode(supplierGstin);
      const isInterState = Boolean(companyState && supplierStateCode && companyState !== supplierStateCode);

      const totalAmount = Number(inv.total_amount || 0);
      let taxAmount = Number(inv.tax_amount || 0);
      if (taxAmount === 0 && Array.isArray(inv.lines)) {
        taxAmount = inv.lines.reduce((sum, line) => sum + Number(line.tax_amount || 0), 0);
      }
      taxAmount = +taxAmount.toFixed(2);
      const subtotal = inv.subtotal ? Number(inv.subtotal) : (taxAmount > 0 ? +(totalAmount - taxAmount).toFixed(2) : totalAmount);

      return {
        id: String(inv.id),
        docType: 'INVOICE' as const,
        docNumber: inv.document_number || `INV-${inv.id}`,
        vendorInvoiceNumber: inv.vendor_invoice_number || (inv as any).vendorInvoiceNumber || '',
        supplierName: inv.supplier_name || `Supplier #${inv.supplier_id}`,
        supplierId: String(inv.supplier_id),
        supplierGstin,
        supplierState,
        date: inv.document_date || inv.created_at || new Date().toISOString(),
        status: (inv.status || 'DRAFT').toUpperCase(),
        subtotal,
        taxAmount,
        totalAmount,
        isInterState,
        linesCount: inv.lines?.length || 0,
        notes: inv.notes || '',
        original: inv,
      };
    });
  }, [rawInvoices, companyState]);

  // Enrich selectedDoc with supplier GSTIN and state from organisations lookup if missing
  useEffect(() => {
    if (selectedDoc && !selectedDoc.supplierGstin && selectedDoc.supplierId) {
      let isMounted = true;
      getOrganisationById(selectedDoc.supplierId).then((org) => {
        if (!isMounted || !org) return;
        const gstin = (org as any).gstin || (org as any).tax_number || '';
        if (gstin) {
          const supplierState = getStateNameFromGstin(gstin);
          const supplierStateCode = extractStateCode(gstin);
          const isInterState = Boolean(companyState && supplierStateCode && companyState !== supplierStateCode);
          setSelectedDoc((prev) => {
            if (!prev || prev.id !== selectedDoc.id || prev.docType !== selectedDoc.docType) return prev;
            return {
              ...prev,
              supplierGstin: gstin,
              supplierState,
              isInterState,
            };
          });
        }
      });
      return () => {
        isMounted = false;
      };
    }
  }, [selectedDoc, getOrganisationById, companyState]);

  // Filtered documents
  const filteredDocuments = useMemo(() => {
    const list = activeTab === 'orders'
      ? normalizedOrders
      : activeTab === 'invoices'
        ? normalizedInvoices
        : [...normalizedOrders, ...normalizedInvoices].sort(
            (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
          );

    return list.filter((doc) => {
      // 1. Status Filter
      if (statusFilter !== 'ALL') {
        const docStatus = doc.status.toUpperCase();
        if (statusFilter === 'RECEIVED') {
          if (!['RECEIVED', 'FULLY_RECEIVED', 'FULFILLED', 'PAID'].includes(docStatus)) {
            return false;
          }
        } else if (statusFilter === 'APPROVED') {
          if (!['APPROVED', 'CONFIRMED'].includes(docStatus)) {
            return false;
          }
        } else if (statusFilter === 'CANCELLED') {
          if (!['CANCELLED', 'VOID'].includes(docStatus)) {
            return false;
          }
        } else if (docStatus !== statusFilter) {
          return false;
        }
      }

      // 2. Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchNumber = doc.docNumber.toLowerCase().includes(q);
        const matchSupplier = doc.supplierName.toLowerCase().includes(q);
        const matchId = doc.id.toLowerCase().includes(q);
        const matchVendorBill = doc.vendorInvoiceNumber ? doc.vendorInvoiceNumber.toLowerCase().includes(q) : false;
        if (!matchNumber && !matchSupplier && !matchId && !matchVendorBill) {
          return false;
        }
      }

      return true;
    });
  }, [activeTab, normalizedOrders, normalizedInvoices, statusFilter, searchQuery]);

  // Keep selectedDoc in sync with latest document data
  useEffect(() => {
    if (selectedDoc) {
      const allDocs = [...normalizedOrders, ...normalizedInvoices];
      const updated = allDocs.find((d) => d.id === selectedDoc.id && d.docType === selectedDoc.docType);
      if (updated && updated.status !== selectedDoc.status) {
        setSelectedDoc(updated);
      }
    }
  }, [normalizedOrders, normalizedInvoices, selectedDoc]);

  // Derived companion timeline events scoped by selectedDoc or activeTab
  const timelineEvents: PurchaseTimelineEvent[] = useMemo(() => {
    const events: PurchaseTimelineEvent[] = [];

    const relevantDocs = selectedDoc
      ? [selectedDoc]
      : activeTab === 'orders'
        ? normalizedOrders
        : activeTab === 'invoices'
          ? normalizedInvoices
          : [...normalizedOrders, ...normalizedInvoices].sort(
              (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
            );

    relevantDocs.slice(0, 15).forEach((doc) => {
      // Creation Event
      events.push({
        id: `created-${doc.docType}-${doc.id}`,
        docNumber: doc.docNumber,
        docType: doc.docType,
        timestamp: doc.date,
        title: `${doc.docType === 'PO' ? 'Purchase Order' : 'Supplier Invoice'} Issued`,
        description: `${doc.supplierName} • Total ${new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(doc.totalAmount)}`,
        eventType: 'CREATED',
        statusBadge: 'DRAFT',
        amount: doc.totalAmount,
      });

      // Status Milestones
      if (['APPROVED', 'CONFIRMED', 'RECEIVED', 'FULLY_RECEIVED', 'FULFILLED', 'PAID'].includes(doc.status)) {
        events.push({
          id: `approved-${doc.docType}-${doc.id}`,
          docNumber: doc.docNumber,
          docType: doc.docType,
          timestamp: doc.date,
          title: `${doc.docType === 'PO' ? 'PO' : 'Invoice'} Approved`,
          description: `Authorized for intake & verification.`,
          eventType: 'APPROVED',
          statusBadge: 'APPROVED',
        });
      }

      if (['RECEIVED', 'FULLY_RECEIVED', 'FULFILLED', 'PAID'].includes(doc.status)) {
        events.push({
          id: `arrived-${doc.docType}-${doc.id}`,
          docNumber: doc.docNumber,
          docType: doc.docType,
          timestamp: doc.date,
          title: `Direct Goods Arrival & Stock Inwarded`,
          description: `Auto stock movement registered and balance updated in warehouse.`,
          eventType: 'ARRIVED',
          statusBadge: 'RECEIVED',
        });
      }

      if (['CANCELLED', 'VOID'].includes(doc.status)) {
        events.push({
          id: `cancelled-${doc.docType}-${doc.id}`,
          docNumber: doc.docNumber,
          docType: doc.docType,
          timestamp: doc.date,
          title: `${doc.docType === 'PO' ? 'PO' : 'Invoice'} Cancelled`,
          description: `Document cancelled and unfulfilled obligations reversed.`,
          eventType: 'CANCELLED',
          statusBadge: 'CANCELLED',
        });
      }
    });

    return events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [selectedDoc, normalizedOrders, normalizedInvoices, activeTab]);

  // Actions
  const approvePO = useCallback(async (id: string) => {
    try {
      await approveOrderAPI(id);
      await refresh();
      return true;
    } catch {
      return false;
    }
  }, [approveOrderAPI, refresh]);

  const directArrivePO = useCallback(async (id: string, locationId?: string) => {
    try {
      await receiveOrderAPI(id, locationId ? { location_id: locationId } : {});
      await refresh();
      return true;
    } catch {
      return false;
    }
  }, [receiveOrderAPI, refresh]);

  const approveInvoice = useCallback(async (id: string) => {
    try {
      await approveInvoiceAPI(id);
      await refresh();
      return true;
    } catch {
      return false;
    }
  }, [approveInvoiceAPI, refresh]);

  const cancelPO = useCallback(async (id: string) => {
    try {
      await cancelOrderAPI(id);
      await refresh();
      return true;
    } catch {
      return false;
    }
  }, [cancelOrderAPI, refresh]);

  const cancelInvoice = useCallback(async (id: string) => {
    try {
      await cancelInvoiceAPI(id);
      await refresh();
      return true;
    } catch {
      return false;
    }
  }, [cancelInvoiceAPI, refresh]);

  const createQuickPO = useCallback(async (payload: any) => {
    try {
      const created = await createOrderAPI(payload);
      await refresh();
      return toPurchaseAgentDoc(created || payload, 'PO', companyState, payload);
    } catch (err: any) {
      throw err;
    }
  }, [createOrderAPI, refresh, companyState]);

  const createQuickInvoice = useCallback(async (payload: any) => {
    try {
      const created = await createInvoiceAPI(payload);
      await refresh();
      return toPurchaseAgentDoc(created || payload, 'INVOICE', companyState, payload);
    } catch (err: any) {
      throw err;
    }
  }, [createInvoiceAPI, refresh, companyState]);

  return {
    activeTab,
    setActiveTab,
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    selectedDoc,
    setSelectedDoc,
    documents: filteredDocuments,
    orders: normalizedOrders,
    invoices: normalizedInvoices,
    ordersCount: normalizedOrders.length,
    invoicesCount: normalizedInvoices.length,
    totalCount: normalizedOrders.length + normalizedInvoices.length,
    timelineEvents,
    loading,
    error,
    refresh,
    approvePO,
    directArrivePO,
    approveInvoice,
    cancelPO,
    cancelInvoice,
    createQuickPO,
    createQuickInvoice,
    isDocCancellable,
  };
}
