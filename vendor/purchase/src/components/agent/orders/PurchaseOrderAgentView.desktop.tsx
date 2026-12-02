import React from 'react';
import {
  FileText,
  Search,
  Plus,
  Settings,
  Maximize2,
  Minimize2,
  ArrowRight,
  ArrowLeft,
  RefreshCw,
  X,
  Activity,
} from 'lucide-react';
import { PurchaseOrder3DIcon } from '@geeksman/core-ui';
import { PurchaseAgentWorkspaceState } from '../../../hooks/usePurchaseAgentWorkspace';
import { PurchaseAgentStreamCard } from '../PurchaseAgentStreamCard';
import { PurchaseAgentSettingsDrawer } from '../settings/PurchaseAgentSettingsDrawer';
import { QuickPurchaseCard } from '../QuickPurchaseCard';
import { PurchaseDocCardMobile } from '../PurchaseDocCard.mobile';
import { PurchaseOrderDetailSection } from './PurchaseOrderDetailSection';
import '../PurchaseAgent.css';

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
  width: 340,
  minWidth: 300,
  maxWidth: 380,
  display: 'flex',
  flexDirection: 'column',
  height: '100%',
  overflow: 'hidden',
  flexShrink: 0,
};

const centerColStyle: React.CSSProperties = {
  flex: 1,
  minWidth: 0,
  display: 'flex',
  flexDirection: 'column',
  height: '100%',
  overflow: 'hidden',
};

export interface PurchaseOrderAgentViewDesktopProps {
  hideHeader?: boolean;
  workspace: PurchaseAgentWorkspaceState;
}

export const PurchaseOrderAgentViewDesktop: React.FC<PurchaseOrderAgentViewDesktopProps> = ({
  hideHeader = false,
  workspace,
}) => {
  const {
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    selectedDoc,
    documents,
    timelineEvents,
    loading,
    refresh,
    approvePO,
    directArrivePO,
    cancelPO,
    isContracted,
    setIsContracted,
    isFullScreen,
    setIsFullScreen,
    isSettingsOpen,
    setIsSettingsOpen,
    desktopMode,
    setDesktopMode,
    handleDocumentSelect,
    handleOpenNewPO,
  } = workspace;

  const statusOptions = ['ALL', 'DRAFT', 'APPROVED', 'RECEIVED', 'CANCELLED'] as const;

  return (
    <div className="purchase-agent-root flex flex-col h-full w-full bg-slate-100 overflow-hidden font-sans" style={mainContainerStyle}>
      {!hideHeader && (
        <div className="h-14 bg-white border-b border-slate-200 px-5 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-white border border-slate-200/80 shadow-xs flex items-center justify-center p-0.5">
              <PurchaseOrder3DIcon size={28} />
            </div>
            <div>
              <h1 className="text-sm font-bold text-slate-900 leading-tight">Purchase Orders • Procurement Desk</h1>
              <p className="text-[11px] text-slate-500">Live order pipelines, supplier commitments &amp; auto-stock inwarding</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleOpenNewPO}
              className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm flex items-center gap-1.5 transition-all"
              title="Launch In-Card Fast Voucher Desk (F2)"
            >
              <Plus size={14} />
              <span>Quick PO [F2]</span>
            </button>

            <button
              onClick={refresh}
              className={`p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all ${loading ? 'animate-spin' : ''}`}
              title="Refresh Purchase Feed"
            >
              <RefreshCw size={16} />
            </button>

            <button
              onClick={() => setIsSettingsOpen(true)}
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all"
              title="Agent Settings & Automation"
            >
              <Settings size={16} />
            </button>

            <button
              onClick={() => setIsFullScreen(!isFullScreen)}
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all"
              title={isFullScreen ? 'Exit Full Screen' : 'Full Screen'}
            >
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
                placeholder="Search orders, suppliers, PO#..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder:text-slate-400"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600">
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 mt-2.5 overflow-x-auto no-scrollbar py-0.5">
              {statusOptions.map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-full transition-all shrink-0 ${
                    statusFilter === st ? 'bg-slate-900 text-white shadow-xs' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2 bg-slate-50/30">
            {loading && documents.length === 0 ? (
              <div className="space-y-2.5">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="animate-pulse flex items-start gap-3 p-3 rounded-xl bg-white border border-slate-100">
                    <div className="w-9 h-9 rounded-lg bg-slate-200" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 bg-slate-200 rounded w-24" />
                      <div className="h-3 bg-slate-200 rounded w-36" />
                    </div>
                  </div>
                ))}
              </div>
            ) : documents.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                <FileText size={24} className="mx-auto mb-2 opacity-40 text-slate-400" />
                No purchase orders found matching filters.
                <div className="mt-3">
                  <button
                    onClick={handleOpenNewPO}
                    className="px-3 py-1.5 text-xs text-blue-600 bg-blue-50 border border-blue-200 rounded-lg font-medium hover:bg-blue-100 transition-all"
                  >
                    + Issue First PO
                  </button>
                </div>
              </div>
            ) : (
              documents.map((doc, idx) => (
                <PurchaseDocCardMobile
                  key={`order-${doc.id}`}
                  doc={doc}
                  index={idx + 1}
                  isSelected={selectedDoc?.id === doc.id}
                  onClick={handleDocumentSelect}
                />
              ))
            )}
          </div>

          <div className="p-2.5 border-t border-slate-200 bg-slate-50 text-[11px] text-slate-500 flex items-center justify-between">
            <span className="font-medium text-slate-700">{documents.length} Orders</span>
            <button onClick={handleOpenNewPO} className="text-emerald-700 font-semibold hover:text-emerald-800 flex items-center gap-1">
              <Plus size={13} />
              <span>New PO</span>
            </button>
          </div>
        </div>

        <div className="flex-1 flex flex-col h-full bg-slate-100 overflow-hidden" style={centerColStyle}>
          {desktopMode === 'create_po' ? (
            <div className="h-full flex flex-col bg-white overflow-hidden shadow-xs border-r border-slate-200">
              <QuickPurchaseCard
                initialMode="PO"
                onClose={() => setDesktopMode('stream')}
                onSuccess={() => {
                  setDesktopMode('stream');
                  refresh();
                }}
                fullHeight={true}
              />
            </div>
          ) : selectedDoc ? (
            <PurchaseOrderDetailSection
              selectedDoc={selectedDoc}
              approvePO={approvePO}
              directArrivePO={directArrivePO}
              cancelPO={cancelPO}
            />
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-8 text-center text-slate-400">
              <div className="w-16 h-16 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-center mb-4 p-2">
                <PurchaseOrder3DIcon size={48} />
              </div>
              <h3 className="text-sm font-bold text-slate-800">Select a Purchase Order</h3>
              <p className="text-xs text-slate-500 max-w-sm mt-1">
                Choose an order from the feed to inspect line items, authorize supplier deliveries, or inward warehouse stock.
              </p>
              <button
                onClick={handleOpenNewPO}
                className="mt-4 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-all"
              >
                <Plus size={14} />
                <span>Issue New PO [F2]</span>
              </button>
            </div>
          )}
        </div>

        <div className={`border-l border-slate-200 bg-white flex flex-col h-full overflow-hidden transition-all duration-300 ${isContracted ? 'w-10' : 'w-80'}`}>
          <div className="h-11 px-3 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
            {!isContracted && (
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <Activity size={14} className="text-blue-600" />
                <span>Order Activity Stream</span>
              </div>
            )}
            <button
              onClick={() => setIsContracted(!isContracted)}
              className="p-1 text-slate-400 hover:text-slate-600 rounded transition-all"
              title={isContracted ? 'Expand timeline' : 'Collapse timeline'}
            >
              {isContracted ? <ArrowLeft size={14} /> : <ArrowRight size={14} />}
            </button>
          </div>

          {!isContracted && (
            <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
              {timelineEvents.map((event) => (
                <PurchaseAgentStreamCard key={event.id} event={event} />
              ))}
            </div>
          )}
        </div>
      </div>

      <PurchaseAgentSettingsDrawer isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </div>
  );
};
