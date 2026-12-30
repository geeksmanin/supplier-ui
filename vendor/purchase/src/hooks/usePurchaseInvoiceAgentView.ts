import { useState, useEffect } from 'react';
import { useShortcutAction } from '@geeksman/core-ui';
import { usePurchaseAgent, PurchaseAgentDoc } from './usePurchaseAgent';

export function usePurchaseInvoiceAgentView() {
  const {
    setActiveTab,
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    selectedDoc,
    setSelectedDoc,
    documents,
    timelineEvents,
    loading,
    refresh,
    approveInvoice,
    cancelInvoice,
  } = usePurchaseAgent();

  useEffect(() => {
    setActiveTab('invoices');
  }, [setActiveTab]);

  const [isContracted, setIsContracted] = useState<boolean>(false);
  const [isFullScreen, setIsFullScreen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [desktopMode, setDesktopMode] = useState<'stream' | 'create_invoice'>('stream');

  const handleDocumentSelect = (doc: PurchaseAgentDoc) => {
    setDesktopMode('stream');
    setSelectedDoc(doc);
  };

  const handleOpenNewInvoice = () => {
    setSelectedDoc(null);
    setDesktopMode('create_invoice');
  };

  useShortcutAction('purchase.invoice_agent.new', handleOpenNewInvoice, {
    scope: 'page:purchase-invoice-agent',
    defaultShortcut: 'f2',
    label: 'New Purchase Invoice',
    category: 'Purchase',
    allowInInput: true,
  });

  return {
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    selectedDoc,
    setSelectedDoc,
    documents,
    timelineEvents,
    loading,
    refresh,
    approveInvoice,
    cancelInvoice,
    isContracted,
    setIsContracted,
    isFullScreen,
    setIsFullScreen,
    isSettingsOpen,
    setIsSettingsOpen,
    desktopMode,
    setDesktopMode,
    handleDocumentSelect,
    handleOpenNewInvoice,
  };
}
