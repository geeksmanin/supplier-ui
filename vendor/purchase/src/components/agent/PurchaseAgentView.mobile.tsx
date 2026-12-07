import React from 'react';
import {
  FileText,
  Receipt,
  Search,
  Plus,
  Settings,
  CheckCircle,
  PackageCheck,
  Ban,
  X,
  Activity,
  ArrowLeft,
  RefreshCw,
} from 'lucide-react';
import { PurchaseOrder3DIcon, Invoices3DIcon } from '@geeksman/core-ui';
import { PurchaseAgentWorkspaceState, getStatusBadgeVariant, getFilterLabel } from '../../hooks/usePurchaseAgentWorkspace';
import { PurchaseAgentSettingsDrawer } from './settings/PurchaseAgentSettingsDrawer';
import { QuickPurchaseCard } from './QuickPurchaseCard';
import { PurchaseDocCardMobile } from './PurchaseDocCard.mobile';
import { PurchaseAgentPinnedCreator } from './PurchaseAgentPinnedCreator';
import { PurchaseAgentMobileDetailBody } from './PurchaseAgentMobileDetailSheet';
import './PurchaseAgent.css';

export interface PurchaseAgentViewMobileProps {
  hideHeader?: boolean;
  workspace: PurchaseAgentWorkspaceState;
}

export type PurchaseMobileWorkspaceMode = 'feed' | 'create_po' | 'create_invoice';

export const PurchaseAgentViewMobile: React.FC<PurchaseAgentViewMobileProps> = ({
  hideHeader = false,
  workspace,
}) => {
  const {
    activeTab,
    setActiveTab,
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    selectedDoc,
    setSelectedDoc,
    documents,
    ordersCount,
    invoicesCount,
    timelineEvents,
    loading,
    refresh,
    approvePO,
    directArrivePO,
    approveInvoice,
    cancelPO,
    cancelInvoice,
    isDocCancellable,
    workspaceMode,
    setWorkspaceMode,
    isDetailOpen,
    setIsDetailOpen,
    setIsTimelineOpen,
    isSettingsOpen,
    setIsSettingsOpen,
    documentTimeline,
    handleBackToDesk,
    handleDocumentSelect,
    handleOpenNewPO,
    handleOpenNewInvoice,
  } = workspace;

  const statusOptions = ['ALL', 'DRAFT', 'APPROVED', 'RECEIVED', 'CANCELLED'] as const;

  if (workspaceMode === 'create_po' || workspaceMode === 'create_invoice') {
    return (
      <div className="purchase-mobile-fullscreen-overlay">
        <QuickPurchaseCard
          initialMode={workspaceMode === 'create_po' ? 'PO' : 'INVOICE'}
          fullWidth={true}
          fullHeight={true}
          onClose={handleBackToDesk}
          onSuccess={(createdDoc) => {
            setWorkspaceMode('feed');
            if (createdDoc) {
              setSelectedDoc(createdDoc);
              setIsDetailOpen(true);
            }
            refresh();
          }}
        />
      </div>
    );
  }

  return (
    <div
      className="purchase-agent-root purchase-agent-mobile-root flex flex-col h-full bg-slate-50 overflow-hidden relative"
      style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}
    >
      {!hideHeader && (
        <div className="p-3 bg-white border-b border-slate-200 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-white border border-slate-200/80 shadow-xs flex items-center justify-center p-0.5">
              <PurchaseOrder3DIcon size={22} />
            </div>
            <h1 className="text-xs font-bold text-slate-800">Purchase Desk</h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsTimelineOpen(true)}
              className="p-1.5 rounded-lg bg-slate-100 text-slate-600 relative active:scale-95 transition-transform"
              title="Timeline"
            >
              <Activity size={16} />
              {timelineEvents.length > 0 && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-500" />}
            </button>
            <button onClick={() => setIsSettingsOpen(true)} className="p-1.5 rounded-lg bg-slate-100 text-slate-600 active:scale-95 transition-transform" title="Settings">
              <Settings size={16} />
            </button>
          </div>
        </div>
      )}

      <div className="purchase-agent-master-header purchase-desk-switch-header mobile">
        <div className="purchase-agent-segmented-wrap purchase-desk-segmented-wrap mobile">
          <button
            type="button"
            onClick={() => {
              setActiveTab('desk');
              handleBackToDesk();
            }}
            className={`purchase-agent-segment-btn purchase-desk-segment-btn ${activeTab === 'desk' ? 'active active-desk' : ''}`}
            title="Procurement Pulse & Desk"
          >
            <Activity size={14} />
            <span>Desk</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('orders');
              handleBackToDesk();
            }}
            className={`purchase-agent-segment-btn purchase-desk-segment-btn ${activeTab === 'orders' ? 'active active-orders' : ''}`}
            title="Purchase Orders"
          >
            <FileText size={14} />
            <span>Order</span>
            {ordersCount > 0 && <span className="purchase-desk-badge-count orders">{ordersCount}</span>}
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('invoices');
              handleBackToDesk();
            }}
            className={`purchase-agent-segment-btn purchase-desk-segment-btn ${activeTab === 'invoices' ? 'active active-invoices' : ''}`}
            title="Purchase Invoices / Bills"
          >
            <Receipt size={14} />
            <span>Invoice</span>
            {invoicesCount > 0 && <span className="purchase-desk-badge-count invoices">{invoicesCount}</span>}
          </button>
        </div>

        <div className="purchase-desk-search-row">
          <div className="purchase-desk-search-input-wrap">
            <Search size={14} color="#54656F" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                activeTab === 'desk'
                  ? 'Search desk by PO #, supplier...'
                  : activeTab === 'orders'
                    ? 'Search orders by PO #, supplier...'
                    : 'Search invoices by invoice #, supplier...'
              }
              className="purchase-desk-search-input text-xs"
            />
            {searchQuery.trim().length > 0 && (
              <button type="button" onClick={() => setSearchQuery('')} className="purchase-desk-search-clear" title="Clear search">
                <X size={13} />
              </button>
            )}
          </div>

          <button type="button" onClick={() => refresh()} title="Refresh" className="purchase-desk-search-refresh">
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>

        <div className="purchase-desk-pills-row">
          {statusOptions.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setStatusFilter(opt)}
              className={`purchase-desk-pill-btn text-[10px] ${statusFilter === opt ? 'active' : ''}`}
            >
              <span>{getFilterLabel(opt)}</span>
            </button>
          ))}
        </div>
      </div>

      <div
        className="purchase-desk-list-feed mobile flex-1 overflow-y-auto p-2 space-y-2 pb-24 relative"
        style={{ flex: '1 1 0%', minHeight: 0, height: '100%', overflowY: 'auto', overflowX: 'hidden', position: 'relative', WebkitOverflowScrolling: 'touch' }}
      >
        <PurchaseAgentPinnedCreator activeTab={activeTab} onSelectNewPO={handleOpenNewPO} onSelectNewInvoice={handleOpenNewInvoice} compact={true} />

        {loading && documents.length === 0 ? (
          <div className="space-y-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="animate-pulse flex items-start gap-3 p-3 rounded-xl bg-white border border-slate-100">
                <div className="w-10 h-10 rounded-lg bg-slate-200" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-slate-200 rounded w-24" />
                  <div className="h-3 bg-slate-200 rounded w-40" />
                  <div className="h-2.5 bg-slate-200 rounded w-16" />
                </div>
              </div>
            ))}
          </div>
        ) : documents.length === 0 ? (
          <div className="purchase-desk-empty-state">
            <div className="purchase-desk-empty-icon">{activeTab === 'orders' ? <FileText size={22} /> : <Receipt size={22} />}</div>
            <h4 className="purchase-desk-empty-title">No {activeTab === 'orders' ? 'Orders' : 'Invoices'} Found</h4>
            <p className="purchase-desk-empty-subtitle">
              {searchQuery.trim() || statusFilter !== 'ALL'
                ? 'No records match your active search or status filter.'
                : `Tap below to create your first ${activeTab === 'orders' ? 'purchase order' : 'supplier bill'}.`}
            </p>
            <button type="button" onClick={activeTab === 'orders' ? handleOpenNewPO : handleOpenNewInvoice} className="purchase-btn-primary">
              <Plus size={14} strokeWidth={2.5} />
              <span>{activeTab === 'orders' ? 'New Purchase Order' : 'Record Invoice'}</span>
            </button>
          </div>
        ) : (
          documents.map((doc, docIdx) => (
            <PurchaseDocCardMobile key={`${doc.docType}-${doc.id}`} doc={doc} index={docIdx} onClick={handleDocumentSelect} />
          ))
        )}
      </div>

      <button type="button" onClick={activeTab === 'orders' ? handleOpenNewPO : handleOpenNewInvoice} className="purchase-mobile-fab" title="New Fast Voucher">
        <Plus size={24} />
      </button>

      {isDetailOpen && selectedDoc && (
        <div className="purchase-mobile-fullscreen-overlay">
          <div className="purchase-mobile-detail-topbar">
            <div className="purchase-mobile-detail-topbar-left">
              <button type="button" onClick={handleBackToDesk} className="purchase-mobile-nav-btn" aria-label="Back">
                <ArrowLeft size={20} />
              </button>
              <div className="purchase-mobile-detail-topbar-info">
                <span className="purchase-mobile-detail-topbar-title">{selectedDoc.docNumber}</span>
                <span className={`purchase-desk-status-badge ${getStatusBadgeVariant(selectedDoc.status)}`}>{selectedDoc.status}</span>
              </div>
            </div>
            <button type="button" onClick={handleBackToDesk} className="purchase-mobile-nav-btn" aria-label="Close">
              <X size={20} />
            </button>
          </div>

          <div className="purchase-mobile-scroll-body">
            <div className="purchase-mobile-detail-card">
              <div className="purchase-mobile-card-main">
                <div className={`purchase-desk-list-icon ${selectedDoc.docType === 'PO' ? 'po' : 'invoice'}`}>
                  {selectedDoc.docType === 'PO' ? <PurchaseOrder3DIcon size={28} /> : <Invoices3DIcon size={28} />}
                </div>
                <div className="purchase-mobile-card-text">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-bold text-sm text-slate-900">{selectedDoc.docNumber}</span>
                    <span className={`purchase-desk-status-badge ${getStatusBadgeVariant(selectedDoc.status)}`}>{selectedDoc.status}</span>
                    <span className={`purchase-desk-supply-type-badge ${selectedDoc.isInterState ? 'inter' : 'intra'}`}>
                      {selectedDoc.isInterState ? 'Inter-State (IGST)' : 'Intra-State (CGST + SGST)'}
                    </span>
                  </div>
                  <div className="purchase-mobile-card-supplier">{selectedDoc.supplierName}</div>
                  <div className="purchase-mobile-card-gstin">
                    {selectedDoc.supplierGstin ? (
                      <>
                        <span>GSTIN: {selectedDoc.supplierGstin}</span>
                        {selectedDoc.supplierState && <span className="purchase-desk-gstin-state">• {selectedDoc.supplierState}</span>}
                      </>
                    ) : (
                      <span className="purchase-desk-gstin-unregistered">Unregistered Vendor</span>
                    )}
                  </div>
                  <div className="purchase-mobile-card-subline">
                    {selectedDoc.docType === 'INVOICE' && (selectedDoc.vendorInvoiceNumber || selectedDoc.original?.vendor_invoice_number) && (
                      <span className="purchase-mobile-detail-bill-tag">
                        Bill: {selectedDoc.vendorInvoiceNumber || selectedDoc.original?.vendor_invoice_number}
                      </span>
                    )}
                    <span>{new Date(selectedDoc.date).toLocaleDateString(undefined, { day: '2-digit', month: '2-digit', year: 'numeric' })}</span>
                    <span className="purchase-mobile-dot">•</span>
                    <span>{selectedDoc.original?.lines?.length || (selectedDoc.linesCount && selectedDoc.linesCount > 0 ? selectedDoc.linesCount : 1)} items</span>
                  </div>
                </div>
              </div>
              <div className="purchase-mobile-card-amount-box">
                <span className="purchase-mobile-card-amount-label">Total</span>
                <div className="purchase-mobile-card-amount-val">₹{selectedDoc.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
              </div>
            </div>

            <div className="purchase-mobile-actions-stack">
              {selectedDoc.docType === 'PO' && ['DRAFT', 'NEW', 'PENDING'].includes(selectedDoc.status) && (
                <button
                  type="button"
                  onClick={() => {
                    approvePO(selectedDoc.id);
                    handleBackToDesk();
                  }}
                  className="purchase-mobile-btn-approve"
                >
                  <CheckCircle size={15} />
                  <span>Approve Purchase Order</span>
                </button>
              )}

              {selectedDoc.docType === 'PO' && ['APPROVED', 'CONFIRMED'].includes(selectedDoc.status) && (
                <button
                  type="button"
                  onClick={() => {
                    directArrivePO(selectedDoc.id);
                    handleBackToDesk();
                  }}
                  className="purchase-mobile-btn-arrive"
                >
                  <PackageCheck size={15} />
                  <span>Direct Arrival / Stock IN</span>
                </button>
              )}

              {selectedDoc.docType === 'INVOICE' && ['DRAFT', 'NEW'].includes(selectedDoc.status) && (
                <button
                  type="button"
                  onClick={() => {
                    approveInvoice(selectedDoc.id);
                    handleBackToDesk();
                  }}
                  className="purchase-mobile-btn-approve"
                >
                  <CheckCircle size={15} />
                  <span>Approve Invoice</span>
                </button>
              )}

              {isDocCancellable(selectedDoc) && (
                <button
                  type="button"
                  onClick={() => {
                    if (selectedDoc.docType === 'PO') {
                      cancelPO(selectedDoc.id);
                    } else {
                      cancelInvoice(selectedDoc.id);
                    }
                    handleBackToDesk();
                  }}
                  className="purchase-mobile-btn-cancel"
                >
                  <Ban size={13} />
                  <span>Cancel Document</span>
                </button>
              )}
            </div>

            <PurchaseAgentMobileDetailBody selectedDoc={selectedDoc} documentTimeline={documentTimeline} />
          </div>
        </div>
      )}

      <PurchaseAgentSettingsDrawer isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </div>
  );
};

export default PurchaseAgentViewMobile;
