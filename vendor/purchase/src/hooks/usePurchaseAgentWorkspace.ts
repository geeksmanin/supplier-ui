import { useState, useEffect, useMemo, useCallback } from 'react';
import { useShortcutAction, useShortcutScope } from '@geeksman/core-ui';
import { usePurchaseAgent, PurchaseAgentDoc, PurchaseDocType } from './usePurchaseAgent';

export type PurchaseWorkspaceMode = 'feed' | 'create_po' | 'create_invoice';

export function getStatusBadgeVariant(status: string): string {
  switch (status) {
    case 'APPROVED':
    case 'CONFIRMED':
      return 'approved';
    case 'RECEIVED':
    case 'FULLY_RECEIVED':
    case 'FULFILLED':
    case 'PAID':
      return 'received';
    case 'CANCELLED':
    case 'VOID':
      return 'cancelled';
    case 'DRAFT':
    case 'NEW':
    case 'PENDING':
      return 'draft';
    default:
      return 'neutral';
  }
}

export function getStatusBadgeStyle(status: string): string {
  switch (status) {
    case 'APPROVED':
    case 'CONFIRMED':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'RECEIVED':
    case 'FULLY_RECEIVED':
    case 'FULFILLED':
    case 'PAID':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'CANCELLED':
    case 'VOID':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    default:
      return 'bg-amber-50 text-amber-700 border-amber-200';
  }
}

export function getFilterLabel(st: string): string {
  switch (st) {
    case 'ALL':
      return 'All';
    case 'DRAFT':
      return 'Draft';
    case 'APPROVED':
      return 'Approved';
    case 'RECEIVED':
      return 'Received';
    case 'CANCELLED':
      return 'Cancelled';
    default:
      return st;
  }
}

export interface UsePurchaseAgentWorkspaceOptions {
  pinnedTab?: PurchaseDocType;
  enableAutoSelection?: boolean;
  isDesktop?: boolean;
}

export function usePurchaseAgentWorkspace(options: UsePurchaseAgentWorkspaceOptions = {}) {
  const { pinnedTab, enableAutoSelection = false, isDesktop = false } = options;
  const agent = usePurchaseAgent();
  const {
    setActiveTab,
    documents,
    orders,
    invoices,
    selectedDoc,
    setSelectedDoc,
    timelineEvents,
    approvePO,
    directArrivePO,
    cancelPO,
  } = agent;

  const [workspaceMode, setWorkspaceMode] = useState<PurchaseWorkspaceMode>('feed');
  const [desktopMode, setDesktopMode] = useState<'stream' | 'create_po' | 'create_invoice'>('stream');
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isTimelineOpen, setIsTimelineOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [isContracted, setIsContracted] = useState(false);
  const [isOverviewMode, setIsOverviewMode] = useState(false);

  useEffect(() => {
    if (pinnedTab) {
      setActiveTab(pinnedTab);
    }
  }, [pinnedTab, setActiveTab]);

  useEffect(() => {
    if (!enableAutoSelection || !isDesktop) return;
    if (desktopMode !== 'stream') return;
    if (isOverviewMode) return;

    if (documents && documents.length > 0) {
      const isSelectedDocInCurrentView =
        selectedDoc && documents.some((d) => d.id === selectedDoc.id && d.docType === selectedDoc.docType);
      if (!isSelectedDocInCurrentView) {
        setSelectedDoc(documents[0]);
      }
    } else {
      setSelectedDoc(null);
    }
  }, [enableAutoSelection, isDesktop, documents, selectedDoc, setSelectedDoc, desktopMode, isOverviewMode]);

  const handleBackToDesk = useCallback(() => {
    setIsDetailOpen(false);
    setIsOverviewMode(true);
    setSelectedDoc(null);
    setWorkspaceMode('feed');
    setDesktopMode('stream');
  }, [setSelectedDoc]);

  const handleOpenNewPO = useCallback(() => {
    setSelectedDoc(null);
    setWorkspaceMode('create_po');
    setDesktopMode('create_po');
  }, [setSelectedDoc]);

  const handleOpenNewInvoice = useCallback(() => {
    setSelectedDoc(null);
    setWorkspaceMode('create_invoice');
    setDesktopMode('create_invoice');
  }, [setSelectedDoc]);

  const handleDocumentSelect = useCallback(
    (doc: PurchaseAgentDoc) => {
      setIsOverviewMode(false);
      setDesktopMode('stream');
      setSelectedDoc(doc);
      setIsDetailOpen(true);
    },
    [setSelectedDoc]
  );

<<<<<<< HEAD
  useShortcutScope('page:purchase-workspace', isDesktop);

  useShortcutAction('purchase.workspace.new_po', handleOpenNewPO, {
    scope: 'page:purchase-workspace',
    defaultShortcut: 'f2',
    label: 'New Purchase Order',
    category: 'Purchase',
    allowInInput: true,
    enabled: isDesktop,
  });

  useShortcutAction('purchase.workspace.new_invoice', handleOpenNewInvoice, {
    scope: 'page:purchase-workspace',
    defaultShortcut: 'f3',
    label: 'New Purchase Invoice',
    category: 'Purchase',
    allowInInput: true,
    enabled: isDesktop && !pinnedTab,
  });

  useShortcutAction('purchase.workspace.back', handleBackToDesk, {
    scope: 'page:purchase-workspace',
    defaultShortcut: 'escape',
    label: 'Back to Purchase Desk',
    category: 'Purchase',
    allowInInput: true,
    enabled: isDesktop,
  });
=======
  useEffect(() => {
    if (!isDesktop) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      const activeEl = document.activeElement;
      const isInput =
        activeEl &&
        (activeEl.tagName === 'INPUT' ||
          activeEl.tagName === 'TEXTAREA' ||
          activeEl.tagName === 'SELECT' ||
          activeEl.getAttribute('contenteditable') === 'true');
      if (isInput) return;
      if (e.key === 'F2') {
        e.preventDefault();
        handleOpenNewPO();
      } else if (e.key === 'F3' && !pinnedTab) {
        e.preventDefault();
        handleOpenNewInvoice();
      } else if (e.key === 'Escape') {
        handleBackToDesk();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDesktop, pinnedTab, handleOpenNewPO, handleOpenNewInvoice, handleBackToDesk]);
>>>>>>> origin/dev

  const documentTimeline = useMemo(() => {
    if (!selectedDoc) return [];
    return timelineEvents.filter(
      (ev) => ev.docNumber === selectedDoc.docNumber || (ev.title && ev.title.includes(selectedDoc.docNumber))
    );
  }, [selectedDoc, timelineEvents]);

  const pulseMetrics = useMemo(() => {
    const orderList = orders || [];
    const invoiceList = invoices || [];
    const openOrders = orderList.filter((d) => ['DRAFT', 'NEW', 'PENDING', 'APPROVED', 'CONFIRMED'].includes(d.status));
    const pendingReceipts = orderList.filter((d) => ['APPROVED', 'CONFIRMED'].includes(d.status));
    const receivedOrders = orderList.filter((d) => ['RECEIVED', 'FULLY_RECEIVED', 'FULFILLED'].includes(d.status));
    const ordersVolume = orderList.reduce((acc, d) => acc + (d.totalAmount || 0), 0);

    const draftInvoices = invoiceList.filter((d) => ['DRAFT', 'NEW', 'PENDING'].includes(d.status));
    const unpaidInvoices = invoiceList.filter((d) => ['DRAFT', 'NEW', 'PENDING', 'APPROVED', 'CONFIRMED'].includes(d.status));
    const paidInvoices = invoiceList.filter((d) => ['PAID', 'FULLY_PAID'].includes(d.status));
    const invoicesVolume = invoiceList.reduce((acc, d) => acc + (d.totalAmount || 0), 0);

    return {
      openOrdersCount: openOrders.length,
      pendingReceiptsCount: pendingReceipts.length,
      receivedOrdersCount: receivedOrders.length,
      ordersVolume,
      draftInvoicesCount: draftInvoices.length,
      unpaidInvoicesCount: unpaidInvoices.length,
      paidInvoicesCount: paidInvoices.length,
      invoicesVolume,
      totalVolume: ordersVolume + invoicesVolume,
    };
  }, [orders, invoices]);

  const handleApproveAndClose = useCallback(
    (id: string) => {
      void approvePO(id).then(() => setIsDetailOpen(false));
    },
    [approvePO]
  );

  const handleDirectArriveAndClose = useCallback(
    (id: string) => {
      void directArrivePO(id).then(() => setIsDetailOpen(false));
    },
    [directArrivePO]
  );

  const handleCancelAndClose = useCallback(
    (id: string) => {
      void cancelPO(id).then(() => setIsDetailOpen(false));
    },
    [cancelPO]
  );

  return {
    ...agent,
    workspaceMode,
    setWorkspaceMode,
    desktopMode,
    setDesktopMode,
    isDetailOpen,
    setIsDetailOpen,
    isTimelineOpen,
    setIsTimelineOpen,
    isSettingsOpen,
    setIsSettingsOpen,
    isFullScreen,
    setIsFullScreen,
    isContracted,
    setIsContracted,
    isOverviewMode,
    setIsOverviewMode,
    documentTimeline,
    pulseMetrics,
    handleBackToDesk,
    handleOpenNewPO,
    handleOpenNewInvoice,
    handleDocumentSelect,
    handleApproveAndClose,
    handleDirectArriveAndClose,
    handleCancelAndClose,
  };
}

export type PurchaseAgentWorkspaceState = ReturnType<typeof usePurchaseAgentWorkspace>;
