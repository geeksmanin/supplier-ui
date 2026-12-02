import React from 'react';
import {
  FileText,
  Receipt,
  Search,
  Plus,
  Settings,
  Maximize2,
  Minimize2,
  RefreshCw,
  X,
  Activity,
} from 'lucide-react';
import { PurchaseOrder3DIcon, Invoices3DIcon } from '@geeksman/core-ui';
import { PurchaseAgentWorkspaceState, getStatusBadgeVariant, getFilterLabel } from '../../hooks/usePurchaseAgentWorkspace';
import { PurchaseAgentSettingsDrawer } from './settings/PurchaseAgentSettingsDrawer';
import { QuickPurchaseCard } from './QuickPurchaseCard';
import { PurchaseAgentPinnedCreator } from './PurchaseAgentPinnedCreator';
import { PurchaseAgentDetailPanel } from './PurchaseAgentDetailPanel';
import { PurchaseAgentStreamOverview } from './PurchaseAgentPulseGrid';
import './PurchaseAgent.css';

const mainContainerStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  height: '100%',
  overflow: 'hidden',
  position: 'relative',
};

const workspaceStyle: React.CSSProperties = {
  flex: 1,
  display: 'flex',
  flexDirection: 'row',
  minHeight: 0,
  overflow: 'hidden',
  position: 'relative',
};

const leftColStyle: React.CSSProperties = {
  width: 360,
  minWidth: 320,
  maxWidth: 400,
  display: 'flex',
  flexDirection: 'column',
  height: '100%',
  minHeight: 0,
  overflow: 'hidden',
  flexShrink: 0,
};

const feedScrollStyle: React.CSSProperties = {
  flex: '1 1 0%',
  minHeight: 0,
  height: '100%',
  overflowY: 'auto',
  overflowX: 'hidden',
  position: 'relative',
  WebkitOverflowScrolling: 'touch',
};

const centerColStyle: React.CSSProperties = {
  flex: 1,
  minWidth: 0,
  minHeight: 0,
  display: 'flex',
  flexDirection: 'column',
  height: '100%',
  overflow: 'hidden',
};

export interface PurchaseAgentViewDesktopProps {
  hideHeader?: boolean;
  workspace: PurchaseAgentWorkspaceState;
}

export const PurchaseAgentViewDesktop: React.FC<PurchaseAgentViewDesktopProps> = ({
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
    isFullScreen,
    setIsFullScreen,
    isSettingsOpen,
    setIsSettingsOpen,
    desktopMode,
    setDesktopMode,
    setIsOverviewMode,
    documentTimeline,
    pulseMetrics,
    handleBackToDesk,
    handleDocumentSelect,
    handleOpenNewPO,
    handleOpenNewInvoice,
  } = workspace;

  const statusOptions = ['ALL', 'DRAFT', 'APPROVED', 'RECEIVED', 'CANCELLED'] as const;

  return (
    <div className="purchase-agent-root flex flex-col h-full w-full bg-slate-100 overflow-hidden font-sans" style={mainContainerStyle}>
      {!hideHeader && (
        <div className="h-14 bg-white border-b border-slate-200 px-5 flex items-center justify-between shadow-xs flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-white border border-slate-200/80 shadow-xs flex items-center justify-center p-0.5">
              <PurchaseOrder3DIcon size={28} />
            </div>
            <div>
              <h1 className="text-sm font-bold text-slate-900 leading-tight">Purchase Desk</h1>
              <p className="text-[11px] text-slate-500">Live order pipelines, invoices &amp; double-entry stock inwarding</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setSelectedDoc(null);
                setDesktopMode(activeTab === 'orders' ? 'create_po' : 'create_invoice');
              }}
              className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-all"
              title="Launch In-Card Fast Voucher Desk (F2)"
            >
              <Plus size={14} />
              <span>+ New {activeTab === 'orders' ? 'Order' : 'Invoice'} [F2]</span>
            </button>

            <button
              onClick={() => setIsFullScreen(!isFullScreen)}
              className={`p-2 rounded-lg border transition-colors ${isFullScreen ? 'bg-slate-200 border-slate-300 text-slate-800' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
              title={isFullScreen ? 'Exit Full Screen' : 'Full Screen View'}
            >
              {isFullScreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>

            <button
              onClick={() => setIsSettingsOpen(true)}
              className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
              title="Purchase Settings"
            >
              <Settings size={16} />
            </button>
          </div>
        </div>
      )}

      <div className="purchase-agent-workspace flex-1 flex overflow-hidden" style={workspaceStyle}>
        {!isFullScreen && (
          <div className="purchase-agent-col-left" style={leftColStyle}>
            <div className="purchase-desk-switch-header">
              <div className="purchase-agent-segmented-wrap purchase-desk-segmented-wrap">
                <button
                  type="button"
                  onClick={() => {
                    setIsOverviewMode(false);
                    setActiveTab('desk');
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
                    setIsOverviewMode(false);
                    setActiveTab('orders');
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
                    setIsOverviewMode(false);
                    setActiveTab('invoices');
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
                  <Search size={15} color="#54656F" />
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
                    className="purchase-desk-search-input"
                  />
                  {searchQuery.trim().length > 0 && (
                    <button type="button" onClick={() => setSearchQuery('')} className="purchase-desk-search-clear" title="Clear search">
                      <X size={14} />
                    </button>
                  )}
                </div>

                <button type="button" onClick={() => refresh()} title="Refresh desk" className="purchase-desk-search-refresh">
                  <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                </button>
              </div>

              <div className="purchase-desk-pills-row">
                {statusOptions.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`purchase-desk-pill-btn ${statusFilter === st ? 'active' : ''}`}
                  >
                    {getFilterLabel(st)}
                  </button>
                ))}
              </div>
            </div>

            <div className="purchase-desk-list-feed flex-1 overflow-y-auto divide-y divide-slate-100 relative" style={feedScrollStyle}>
              <PurchaseAgentPinnedCreator activeTab={activeTab} onSelectNewPO={handleOpenNewPO} onSelectNewInvoice={handleOpenNewInvoice} />

              {loading && documents.length === 0 ? (
                <div className="p-4 space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="animate-pulse flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="w-10 h-10 rounded-lg bg-slate-200" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3 bg-slate-200 rounded w-24" />
                        <div className="h-3 bg-slate-200 rounded w-40" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : documents.length === 0 ? (
                <div className="purchase-desk-empty-state">
                  <div className="purchase-desk-empty-icon">{activeTab === 'invoices' ? <Receipt size={22} /> : <FileText size={22} />}</div>
                  <h4 className="purchase-desk-empty-title">
                    No {activeTab === 'orders' ? 'Purchase Orders' : activeTab === 'invoices' ? 'Invoices' : 'Procurement Documents'} Found
                  </h4>
                  <p className="purchase-desk-empty-subtitle">
                    {searchQuery.trim() || statusFilter !== 'ALL'
                      ? 'No records match your active search or status filter.'
                      : `Get started by recording your first ${activeTab === 'invoices' ? 'supplier bill' : 'purchase order'}.`}
                  </p>
                  <button type="button" onClick={activeTab === 'invoices' ? handleOpenNewInvoice : handleOpenNewPO} className="purchase-btn-primary">
                    <Plus size={14} strokeWidth={2.5} />
                    <span>{activeTab === 'invoices' ? 'Record Invoice' : 'New Purchase Order'}</span>
                  </button>
                </div>
              ) : (
                documents.map((doc) => {
                  const isSelected = selectedDoc?.id === doc.id && selectedDoc?.docType === doc.docType;
                  return (
                    <div
                      key={`${doc.docType}-${doc.id}`}
                      onClick={() => handleDocumentSelect(doc)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleDocumentSelect(doc);
                        }
                      }}
                      className={`purchase-desk-list-item ${isSelected ? 'selected' : ''}`}
                    >
                      <div className={`purchase-desk-list-icon ${doc.docType === 'PO' ? 'po' : 'invoice'}`}>
                        {doc.docType === 'PO' ? <PurchaseOrder3DIcon size={22} /> : <Invoices3DIcon size={22} />}
                      </div>

                      <div className="purchase-desk-item-body">
                        <div className="purchase-desk-item-header">
                          <span className="purchase-desk-item-docnum" title={doc.docNumber}>
                            {doc.docNumber}
                          </span>
                          <span className={`purchase-desk-status-badge ${getStatusBadgeVariant(doc.status)}`}>{doc.status}</span>
                        </div>
                        <div className="purchase-desk-item-supplier" title={doc.supplierName}>
                          {doc.supplierName}
                        </div>
                        <div className="purchase-desk-item-footer">
                          <span className="purchase-desk-item-date">
                            {doc.docType === 'INVOICE' && doc.vendorInvoiceNumber ? (
                              <span style={{ color: 'var(--wa-teal-green)', fontWeight: 600, marginRight: 6 }}>
                                Bill: {doc.vendorInvoiceNumber} •
                              </span>
                            ) : null}
                            {new Date(doc.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                          </span>
                          <span className="purchase-desk-item-amount">₹{doc.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        <div className="purchase-agent-col-center" style={centerColStyle}>
          {desktopMode === 'create_po' || desktopMode === 'create_invoice' ? (
            <div className="purchase-desk-create-canvas">
              <QuickPurchaseCard
                initialMode={desktopMode === 'create_po' ? 'PO' : 'INVOICE'}
                fullWidth={true}
                fullHeight={true}
                maxWidth="100%"
                onClose={handleBackToDesk}
                onSuccess={(createdDoc) => {
                  setDesktopMode('stream');
                  if (createdDoc) {
                    setSelectedDoc(createdDoc);
                  }
                  refresh();
                }}
              />
            </div>
          ) : selectedDoc ? (
            <PurchaseAgentDetailPanel
              selectedDoc={selectedDoc}
              documentTimeline={documentTimeline}
              isDocCancellable={isDocCancellable}
              onBack={handleBackToDesk}
              onApprovePO={approvePO}
              onDirectArrivePO={directArrivePO}
              onApproveInvoice={approveInvoice}
              onCancelPO={cancelPO}
              onCancelInvoice={cancelInvoice}
            />
          ) : (
            <PurchaseAgentStreamOverview
              activeTab={activeTab}
              pulseMetrics={pulseMetrics}
              timelineEvents={timelineEvents}
              documents={documents}
              onOpenNewPO={handleOpenNewPO}
              onOpenNewInvoice={handleOpenNewInvoice}
              onSelectDoc={handleDocumentSelect}
            />
          )}
        </div>
      </div>

      <PurchaseAgentSettingsDrawer isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </div>
  );
};

export default PurchaseAgentViewDesktop;
