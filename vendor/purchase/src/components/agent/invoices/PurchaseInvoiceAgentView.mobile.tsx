import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Receipt,
  Search, 
  Plus, 
  Settings, 
  CheckCircle, 
  Ban, 
  X,
  Activity,
  Layers,
  Zap,
  ArrowLeft
} from 'lucide-react';
import { usePurchaseAgent, PurchaseAgentDoc } from '../../../hooks/usePurchaseAgent';
import { Invoices3DIcon } from '@geeksman/core-ui';
import { PurchaseAgentSettingsDrawer } from '../settings/PurchaseAgentSettingsDrawer';
import { PurchaseAgentStreamCard } from '../PurchaseAgentStreamCard';
import { QuickPurchaseCard } from '../QuickPurchaseCard';
import { PurchaseDocCardMobile } from '../PurchaseDocCard.mobile';
import '../PurchaseAgent.css';

export interface PurchaseInvoiceAgentViewMobileProps {
  hideHeader?: boolean;
}

export type PurchaseInvoiceMobileWorkspaceMode = 'feed' | 'create_invoice';

export const PurchaseInvoiceAgentViewMobile: React.FC<PurchaseInvoiceAgentViewMobileProps> = ({
  hideHeader = false,
}) => {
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

  // Pin view to invoices
  useEffect(() => {
    setActiveTab('invoices');
  }, [setActiveTab]);

  const [workspaceMode, setWorkspaceMode] = useState<PurchaseInvoiceMobileWorkspaceMode>('feed');
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isTimelineOpen, setIsTimelineOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const statusOptions = ['ALL', 'DRAFT', 'APPROVED', 'CANCELLED'] as const;

  const handleCardClick = (doc: PurchaseAgentDoc) => {
    setSelectedDoc(doc);
    setIsDetailOpen(true);
  };

  const handleOpenNewInvoice = () => {
    setWorkspaceMode('create_invoice');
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

  // 1. In-Card Fast Voucher Create Mode
  if (workspaceMode === 'create_invoice') {
    return (
      <div className="flex flex-col h-full bg-slate-50 overflow-y-auto">
        <QuickPurchaseCard
          initialMode="INVOICE"
          onClose={() => setWorkspaceMode('feed')}
          onSuccess={() => {
            setWorkspaceMode('feed');
            refresh();
          }}
          fullHeight={true}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-slate-100 overflow-hidden font-sans relative">
      {/* Top Application Header */}
      {!hideHeader && (
        <div className="h-13 bg-white border-b border-slate-200 px-4 flex items-center justify-between shrink-0 shadow-xs">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-white border border-slate-200 shadow-xs flex items-center justify-center p-0.5">
              <Invoices3DIcon size={24} />
            </div>
            <div>
              <h1 className="text-xs font-bold text-slate-900 leading-tight">Purchase Invoices</h1>
              <p className="text-[10px] text-slate-500">Supplier Bills & Fast Voucher Entry</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setIsTimelineOpen(true)}
              className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all"
              title="Invoice Stream"
            >
              <Activity size={16} />
            </button>
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all"
              title="Settings"
            >
              <Settings size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div className="p-3 bg-white border-b border-slate-200 space-y-2.5 shrink-0">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={15} />
          <input
            type="text"
            placeholder="Search bills, suppliers, invoice#..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-8 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white transition-all placeholder:text-slate-400"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Status Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          {statusOptions.map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 text-[11px] font-semibold rounded-full transition-all shrink-0 ${
                statusFilter === st
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200/60'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Invoices Feed Scrollable List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {loading && documents.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            Loading purchase bills...
          </div>
        ) : documents.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs px-4">
            <Receipt size={32} className="mx-auto mb-2 opacity-30 text-slate-400" />
            <p className="font-medium text-slate-600">No purchase bills found</p>
            <p className="text-[11px] text-slate-400 mt-1">Tap the plus button below to record your first supplier bill.</p>
          </div>
        ) : (
          documents.map((doc, idx) => (
            <PurchaseDocCardMobile
              key={`invoice-mobile-${doc.id}`}
              doc={doc}
              index={idx + 1}
              onClick={handleCardClick}
            />
          ))
        )}
      </div>

      {/* Bottom Floating Action Bar */}
      <div className="p-3 bg-white/95 backdrop-blur-md border-t border-slate-200 flex items-center justify-between shrink-0 shadow-lg">
        <span className="text-xs font-semibold text-slate-700">{documents.length} Invoices</span>
        <button
          onClick={handleOpenNewInvoice}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md active:scale-95 transition-all"
        >
          <Plus size={15} />
          <span>New Bill</span>
        </button>
      </div>

      {/* Slide-Up Bottom Sheet for Invoice Details */}
      {isDetailOpen && selectedDoc && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end">
          <div 
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity" 
            onClick={() => setIsDetailOpen(false)}
          />
          <div className="relative bg-white rounded-t-2xl max-h-[85vh] flex flex-col overflow-hidden shadow-2xl z-10 animate-in slide-in-from-bottom duration-200">
            {/* Drawer Drag Handle */}
            <div className="w-10 h-1 bg-slate-300 rounded-full mx-auto my-2.5 shrink-0" />

            {/* Drawer Header */}
            <div className="px-4 py-3 border-b border-slate-200 flex items-start justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center p-0.5">
                  <Invoices3DIcon size={28} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-900">{selectedDoc.docNumber}</h3>
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${getStatusBadgeStyle(selectedDoc.status)}`}>
                      {selectedDoc.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">{selectedDoc.supplierName}</p>
                </div>
              </div>
              <button 
                onClick={() => setIsDetailOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-full"
              >
                <X size={18} />
              </button>
            </div>

            {/* Drawer Scrollable Content */}
            <div className="p-4 overflow-y-auto space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-[10px] font-semibold text-slate-500 uppercase block">Total Billed</span>
                  <span className="text-base font-bold text-slate-900 mt-0.5 block">
                    {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(selectedDoc.totalAmount)}
                  </span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-[10px] font-semibold text-slate-500 uppercase block">Line Items</span>
                  <span className="text-base font-bold text-slate-900 mt-0.5 block">
                    {selectedDoc.linesCount ?? selectedDoc.original?.lines?.length ?? 1} Items
                  </span>
                </div>
              </div>

              {/* Line Items List */}
              <div className="rounded-xl border border-slate-200 overflow-hidden">
                <div className="bg-slate-50 px-3 py-2 border-b border-slate-200 text-[11px] font-bold text-slate-700">
                  Invoice Line Items
                </div>
                <div className="divide-y divide-slate-100 max-h-48 overflow-y-auto">
                  {selectedDoc.original?.lines && selectedDoc.original.lines.length > 0 ? (
                    selectedDoc.original.lines.map((ln: any, idx: number) => (
                      <div key={idx} className="p-2.5 text-xs flex justify-between items-center">
                        <div>
                          <div className="font-semibold text-slate-800">{ln.item_name || 'Catalogue Item'}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{ln.sku || ln.item_code || 'SKU'} • Qty: {ln.quantity || 1}</div>
                        </div>
                        <div className="font-bold text-slate-900">
                          ₹{(ln.line_total || ((ln.quantity || 1) * (ln.unit_price || 0))).toFixed(2)}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-3 text-center text-xs text-slate-400">
                      Standard Purchase Bill • Total: ₹{selectedDoc.totalAmount.toFixed(2)}
                    </div>
                  )}
                </div>
              </div>

              {/* Quick Actions in Drawer */}
              <div className="pt-2 space-y-2">
                {selectedDoc.status === 'DRAFT' && (
                  <button
                    onClick={async () => {
                      await approveInvoice(selectedDoc.id);
                      setIsDetailOpen(false);
                    }}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <CheckCircle size={15} />
                    <span>Approve Purchase Bill</span>
                  </button>
                )}

                {!['CANCELLED', 'VOID'].includes(selectedDoc.status) && (
                  <button
                    onClick={async () => {
                      await cancelInvoice(selectedDoc.id);
                      setIsDetailOpen(false);
                    }}
                    className="w-full py-2 text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-1"
                  >
                    <Ban size={14} />
                    <span>Cancel Bill</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Slide-Up Bottom Sheet for Stream/Timeline */}
      {isTimelineOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end">
          <div 
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity" 
            onClick={() => setIsTimelineOpen(false)}
          />
          <div className="relative bg-white rounded-t-2xl max-h-[70vh] flex flex-col overflow-hidden shadow-2xl z-10 animate-in slide-in-from-bottom duration-200">
            <div className="w-10 h-1 bg-slate-300 rounded-full mx-auto my-2.5 shrink-0" />
            <div className="px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">Invoice Activity Timeline</span>
              <button onClick={() => setIsTimelineOpen(false)} className="p-1 text-slate-400">
                <X size={16} />
              </button>
            </div>
            <div className="p-3 overflow-y-auto space-y-2.5">
              {timelineEvents.map((ev) => (
                <PurchaseAgentStreamCard key={ev.id} event={ev} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Settings Drawer */}
      <PurchaseAgentSettingsDrawer
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
};
