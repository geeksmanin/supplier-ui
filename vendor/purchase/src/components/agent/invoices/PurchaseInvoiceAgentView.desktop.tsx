import React from 'react';
import { Search, Plus, Settings, Maximize2, Minimize2, CheckCircle, Ban, ArrowRight, ArrowLeft, RefreshCw, X, Activity, Receipt } from 'lucide-react';
import { DataTable, Invoices3DIcon } from '@geeksman/core-ui';
import type { PurchaseAgentDoc } from '../../../hooks/usePurchaseAgent';
import type { usePurchaseInvoiceAgentView } from '../../../hooks/usePurchaseInvoiceAgentView';
import { PurchaseAgentStreamCard } from '../PurchaseAgentStreamCard';
import { PurchaseAgentSettingsDrawer } from '../settings/PurchaseAgentSettingsDrawer';
import { QuickPurchaseCard } from '../QuickPurchaseCard';
import { PurchaseDocCardMobile } from '../PurchaseDocCard.mobile';
import '../PurchaseAgent.css';

const mainContainerStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', width: '100%', height: '100%', overflow: 'hidden', position: 'relative' };
const workspaceStyle: React.CSSProperties = { flex: 1, display: 'flex', flexDirection: 'row', minHeight: 0, overflow: 'hidden', position: 'relative' };
const leftColStyle: React.CSSProperties = { width: 340, minWidth: 300, maxWidth: 380, display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', flexShrink: 0 };
const centerColStyle: React.CSSProperties = { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' };

export type PurchaseInvoiceAgentViewDesktopProps = Partial<ReturnType<typeof usePurchaseInvoiceAgentView>> & {
  hideHeader?: boolean;
};

const getStatusBadgeStyle = (status: string) => {
  switch (status) {
    case 'APPROVED':
    case 'CONFIRMED':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'PAID':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'CANCELLED':
    case 'VOID':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    default:
      return 'bg-amber-50 text-amber-700 border-amber-200';
  }
};

export const PurchaseInvoiceAgentViewDesktop: React.FC<PurchaseInvoiceAgentViewDesktopProps> = ({
  hideHeader = false,
  statusFilter = 'ALL',
  setStatusFilter = () => {},
  searchQuery = '',
  setSearchQuery = () => {},
  selectedDoc = null,
  documents = [],
  timelineEvents = [],
  loading = false,
  refresh = () => {},
  approveInvoice = () => {},
  cancelInvoice = () => {},
  isContracted = false,
  setIsContracted = () => {},
  isFullScreen = false,
  setIsFullScreen = () => {},
  isSettingsOpen = false,
  setIsSettingsOpen = () => {},
  desktopMode = 'stream',
  setDesktopMode = () => {},
  handleDocumentSelect = () => {},
  handleOpenNewInvoice = () => {},
}) => {
  const statusOptions = ['ALL', 'DRAFT', 'APPROVED', 'CANCELLED'] as const;
  const lineColumns = [
    { key: 'sno', label: '#', width: '48px', render: (_v: any, _r: any, idx: number) => <span className="text-slate-400">{idx + 1}</span> },
    {
      key: 'item_name',
      label: 'SKU / Item',
      render: (_v: any, ln: any) => (
        <div>
          <div className="font-medium text-slate-800">{ln.item_name || 'Catalogue Item'}</div>
          <div className="text-[10px] text-slate-400 font-mono">{ln.sku || ln.item_code || 'SKU-DEFAULT'}</div>
        </div>
      ),
    },
    { key: 'quantity', label: 'Quantity', render: (v: any) => <span className="font-semibold text-slate-700">{v || 1}</span> },
    { key: 'unit_price', label: 'Unit Rate', render: (v: any) => <span>₹{(v || 0).toFixed(2)}</span> },
    {
      key: 'line_total',
      label: 'Line Total',
      render: (_v: any, ln: any) => <span className="font-bold text-slate-900">₹{(ln.line_total || (ln.quantity || 1) * (ln.unit_price || 0)).toFixed(2)}</span>,
    },
  ];

  return (
    <div className="purchase-agent-root flex flex-col h-full w-full bg-slate-100 overflow-hidden font-sans" style={mainContainerStyle}>
      {!hideHeader && (
        <div className="h-14 bg-white border-b border-slate-200 px-5 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-white border border-slate-200/80 shadow-xs flex items-center justify-center p-0.5">
              <Invoices3DIcon size={28} />
            </div>
            <div>
              <h1 className="text-sm font-bold text-slate-900 leading-tight">Purchase Invoices • Supplier Bills</h1>
              <p className="text-[11px] text-slate-500">Fast voucher intake, supplier bills & trade commitments</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleOpenNewInvoice} className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm flex items-center gap-1.5 transition-all" title="Launch Fast Voucher Entry (F2)">
              <Plus size={14} /><span>Quick Bill [F2]</span>
            </button>
            <button onClick={refresh} className={`p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all ${loading ? 'animate-spin' : ''}`} title="Refresh Invoices Feed">
              <RefreshCw size={16} />
            </button>
            <button onClick={() => setIsSettingsOpen(true)} className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all" title="Invoice Settings">
              <Settings size={16} />
            </button>
            <button onClick={() => setIsFullScreen(!isFullScreen)} className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all" title={isFullScreen ? 'Exit Full Screen' : 'Full Screen'}>
              {isFullScreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>
          </div>
        </div>
      )}

      <div className="workspace-body flex-1 flex flex-row min-h-0 overflow-hidden" style={workspaceStyle}>
        <div className="border-r border-slate-200 bg-white flex flex-col h-full overflow-hidden flex-shrink-0" style={leftColStyle}>
          <div className="p-3 border-b border-slate-200 bg-slate-50/50">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 text-slate-400" size={15} />
              <input
                type="text"
                placeholder="Search bills, suppliers, invoice#..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder:text-slate-400"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"><X size={14} /></button>
              )}
            </div>
            <div className="flex items-center gap-1.5 mt-2.5 overflow-x-auto no-scrollbar py-0.5">
              {statusOptions.map((st) => (
                <button key={st} onClick={() => setStatusFilter(st)} className={`px-2.5 py-1 text-[11px] font-medium rounded-full transition-all shrink-0 ${statusFilter === st ? 'bg-slate-900 text-white shadow-xs' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'}`}>
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2 bg-slate-50/30">
            {loading && documents.length === 0 ? (
              <div className="space-y-2 p-2">
                {[1, 2, 3].map((k) => <div key={k} className="h-16 rounded-xl bg-slate-200/70 animate-pulse" />)}
              </div>
            ) : documents.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                <Receipt size={24} className="mx-auto mb-2 opacity-40 text-slate-400" />
                No purchase invoices found matching filters.
                <div className="mt-3">
                  <button onClick={handleOpenNewInvoice} className="px-3 py-1.5 text-xs text-blue-600 bg-blue-50 border border-blue-200 rounded-lg font-medium hover:bg-blue-100 transition-all">
                    + Record First Bill
                  </button>
                </div>
              </div>
            ) : (
              documents.map((doc: PurchaseAgentDoc, idx: number) => (
                <PurchaseDocCardMobile key={`invoice-${doc.id}`} doc={doc} index={idx + 1} isSelected={selectedDoc?.id === doc.id} onClick={handleDocumentSelect} />
              ))
            )}
          </div>

          <div className="p-2.5 border-t border-slate-200 bg-slate-50 text-[11px] text-slate-500 flex items-center justify-between">
            <span className="font-medium text-slate-700">{documents.length} Invoices</span>
            <button onClick={handleOpenNewInvoice} className="text-blue-700 font-semibold hover:text-blue-800 flex items-center gap-1">
              <Plus size={13} /><span>New Bill</span>
            </button>
          </div>
        </div>

        <div className="flex-1 flex flex-col h-full bg-slate-100 overflow-hidden" style={centerColStyle}>
          {desktopMode === 'create_invoice' ? (
            <div className="h-full flex flex-col bg-white overflow-hidden shadow-xs border-r border-slate-200">
              <QuickPurchaseCard initialMode="INVOICE" onClose={() => setDesktopMode('stream')} onSuccess={() => { setDesktopMode('stream'); refresh(); }} fullHeight={true} />
            </div>
          ) : selectedDoc ? (
            <div className="h-full flex flex-col bg-white overflow-y-auto">
              <div className="p-5 border-b border-slate-200 bg-white flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200/80 flex items-center justify-center p-1"><Invoices3DIcon size={32} /></div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-bold text-slate-900 tracking-tight">{selectedDoc.docNumber}</h2>
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${getStatusBadgeStyle(selectedDoc.status)}`}>{selectedDoc.status}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">Supplier: <strong className="text-slate-800">{selectedDoc.supplierName}</strong> • {new Date(selectedDoc.date).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {selectedDoc.status === 'DRAFT' && (
                    <button onClick={() => approveInvoice(selectedDoc.id)} className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-all">
                      <CheckCircle size={14} /><span>Approve Bill</span>
                    </button>
                  )}
                  {!['CANCELLED', 'VOID'].includes(selectedDoc.status) && (
                    <button onClick={() => cancelInvoice(selectedDoc.id)} className="px-3 py-1.5 text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all">
                      <Ban size={13} /><span>Cancel Bill</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="p-6 space-y-6">
                <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider block">Total Billed</span>
                    <span className="text-lg font-bold text-slate-900 mt-1 block">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(selectedDoc.totalAmount)}</span>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider block">Line Items</span>
                    <span className="text-lg font-bold text-slate-900 mt-1 block">{selectedDoc.linesCount ?? selectedDoc.original?.lines?.length ?? 1} Items</span>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider block">Bill Status</span>
                    <span className="text-lg font-bold text-blue-600 mt-1 block">{selectedDoc.status}</span>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 overflow-hidden">
                  <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">Invoice Line Items</span>
                    <span className="text-[11px] text-slate-500">Fast Voucher Breakdown</span>
                  </div>
                  <DataTable columns={lineColumns} data={selectedDoc.original?.lines || []} hideSearch onRowClick={() => {}} />
                </div>

                {selectedDoc.notes && (
                  <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200 text-xs text-amber-900">
                    <strong className="block mb-1">Invoice Remarks:</strong>{selectedDoc.notes}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-8 text-center text-slate-400">
              <div className="w-16 h-16 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-center mb-4 p-2"><Invoices3DIcon size={48} /></div>
              <h3 className="text-sm font-bold text-slate-800">Select a Purchase Invoice</h3>
              <p className="text-xs text-slate-500 max-w-sm mt-1">Choose a supplier bill from the feed to inspect line items, match trade obligations, or approve payments.</p>
              <button onClick={handleOpenNewInvoice} className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-all">
                <Plus size={14} /><span>Record New Bill [F2]</span>
              </button>
            </div>
          )}
        </div>

        <div className={`border-l border-slate-200 bg-white flex flex-col h-full overflow-hidden transition-all duration-300 ${isContracted ? 'w-10' : 'w-80'}`}>
          <div className="h-11 px-3 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
            {!isContracted && (
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <Activity size={14} className="text-blue-600" /><span>Invoice Activity Stream</span>
              </div>
            )}
            <button onClick={() => setIsContracted(!isContracted)} className="p-1 text-slate-400 hover:text-slate-600 rounded transition-all" title={isContracted ? 'Expand timeline' : 'Collapse timeline'}>
              {isContracted ? <ArrowLeft size={14} /> : <ArrowRight size={14} />}
            </button>
          </div>
          {!isContracted && (
            <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
              {timelineEvents.map((event) => <PurchaseAgentStreamCard key={event.id} event={event} />)}
            </div>
          )}
        </div>
      </div>

      <PurchaseAgentSettingsDrawer isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </div>
  );
};
