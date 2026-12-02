import React from 'react';
import { FileText, Receipt, Plus, Activity, ShoppingCart } from 'lucide-react';
import { PurchaseAgentDoc, PurchaseDocType, PurchaseTimelineEvent } from '../../hooks/usePurchaseAgent';
import { PurchaseAgentStreamCard } from './PurchaseAgentStreamCard';

export interface PurchaseAgentStreamOverviewProps {
  activeTab: PurchaseDocType;
  pulseMetrics: PulseMetricsSummary;
  timelineEvents: PurchaseTimelineEvent[];
  documents: PurchaseAgentDoc[];
  onOpenNewPO: () => void;
  onOpenNewInvoice: () => void;
  onSelectDoc: (doc: PurchaseAgentDoc) => void;
}

export const PurchaseAgentStreamOverview: React.FC<PurchaseAgentStreamOverviewProps> = ({
  activeTab,
  pulseMetrics,
  timelineEvents,
  documents,
  onOpenNewPO,
  onOpenNewInvoice,
  onSelectDoc,
}) => {
  return (
    <div className="purchase-stream-workspace flex-1 flex flex-col h-full overflow-hidden">
      <div className="purchase-stream-top-bar purchase-desk-stream-bar">
        <div className="flex items-center gap-2.5">
          <div className="purchase-desk-stream-icon">
            {activeTab === 'orders' ? <FileText size={18} /> : activeTab === 'invoices' ? <Receipt size={18} /> : <Activity size={18} />}
          </div>
          <div>
            <h3 className="m-0 text-sm font-bold text-slate-900">
              {activeTab === 'orders' ? 'Purchase Orders Pulse' : activeTab === 'invoices' ? 'Purchase Invoices Pulse' : 'Procurement Pulse & Desk'}
            </h3>
            <p className="m-0 mt-0.5 text-[11px] text-slate-500">
              {activeTab === 'orders'
                ? 'Order volume, open POs & order audit history stream'
                : activeTab === 'invoices'
                  ? 'Invoice volume, unpaid bills & supplier invoice audit history stream'
                  : 'Real-time order pipeline, warehouse inwarding & audit stream'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {(activeTab === 'desk' || activeTab === 'orders') && (
            <button type="button" onClick={onOpenNewPO} className="purchase-desk-stream-btn-secondary" title="Launch Fast Purchase Order Entry (F2)">
              <Plus size={14} strokeWidth={2.5} />
              <span>New Order [F2]</span>
            </button>
          )}
          {(activeTab === 'desk' || activeTab === 'invoices') && (
            <button type="button" onClick={onOpenNewInvoice} className="purchase-desk-stream-btn-secondary" title="Record Purchase Invoice & Inward Stock (F3)">
              <Receipt size={14} />
              <span>Record Invoice [F3]</span>
            </button>
          )}
        </div>
      </div>

      <div className="purchase-desk-stream-body">
        <PurchaseAgentPulseGrid activeTab={activeTab} pulseMetrics={pulseMetrics} />

        <div className="my-2 text-xs font-bold text-slate-600 uppercase tracking-wider">
          {activeTab === 'orders'
            ? `Order Audit History (${timelineEvents.length})`
            : activeTab === 'invoices'
              ? `Invoice Audit History (${timelineEvents.length})`
              : `Live Audit Activity Stream (${timelineEvents.length})`}
        </div>

        {timelineEvents.length === 0 ? (
          <div className="purchase-desk-stream-empty">
            <ShoppingCart size={36} className="purchase-desk-stream-empty-icon" />
            <h4 className="purchase-desk-stream-empty-title">
              {activeTab === 'orders' ? 'No Order Activities Found' : activeTab === 'invoices' ? 'No Invoice Activities Found' : 'Procurement Desk Ready'}
            </h4>
            <p className="purchase-desk-stream-empty-desc">
              {activeTab === 'orders'
                ? 'Create a purchase order or select an existing order to inspect details.'
                : activeTab === 'invoices'
                  ? 'Record a purchase invoice or select an existing invoice to inspect details.'
                  : 'Select any document from the left list to inspect details, approve vouchers, or inward stock.'}
            </p>
          </div>
        ) : (
          timelineEvents.map((ev) => (
            <PurchaseAgentStreamCard
              key={ev.id}
              event={ev}
              onClickDoc={(docNum) => {
                const match = documents.find((d) => d.docNumber === docNum);
                if (match) {
                  onSelectDoc(match);
                }
              }}
            />
          ))
        )}
      </div>
    </div>
  );
};

export interface PulseMetricsSummary {
  openOrdersCount: number;
  pendingReceiptsCount: number;
  receivedOrdersCount: number;
  ordersVolume: number;
  draftInvoicesCount: number;
  unpaidInvoicesCount: number;
  paidInvoicesCount: number;
  invoicesVolume: number;
  totalVolume: number;
}

export const PurchaseAgentPulseGrid: React.FC<{
  activeTab: PurchaseDocType;
  pulseMetrics: PulseMetricsSummary;
}> = ({ activeTab, pulseMetrics }) => {
  if (activeTab === 'orders') {
    return (
      <div className="purchase-pulse-grid">
        <div className="purchase-pulse-card">
          <span className="purchase-pulse-card-label">Open Orders</span>
          <div className="purchase-pulse-card-val text-emerald-700">{pulseMetrics.openOrdersCount}</div>
          <div className="purchase-pulse-card-sub">Active procurement pipeline</div>
        </div>
        <div className="purchase-pulse-card">
          <span className="purchase-pulse-card-label">Pending Receipts</span>
          <div className="purchase-pulse-card-val text-blue-700">{pulseMetrics.pendingReceiptsCount}</div>
          <div className="purchase-pulse-card-sub">Awaiting warehouse arrival</div>
        </div>
        <div className="purchase-pulse-card">
          <span className="purchase-pulse-card-label">Stock Inwarded</span>
          <div className="purchase-pulse-card-val text-indigo-700">{pulseMetrics.receivedOrdersCount}</div>
          <div className="purchase-pulse-card-sub">Completed warehouse intakes</div>
        </div>
        <div className="purchase-pulse-card">
          <span className="purchase-pulse-card-label">Order Volume</span>
          <div className="purchase-pulse-card-val text-slate-900">
            ₹{pulseMetrics.ordersVolume.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </div>
          <div className="purchase-pulse-card-sub">Total purchase commitments</div>
        </div>
      </div>
    );
  }

  if (activeTab === 'invoices') {
    return (
      <div className="purchase-pulse-grid">
        <div className="purchase-pulse-card">
          <span className="purchase-pulse-card-label">Draft Bills</span>
          <div className="purchase-pulse-card-val text-amber-700">{pulseMetrics.draftInvoicesCount}</div>
          <div className="purchase-pulse-card-sub">Awaiting confirmation</div>
        </div>
        <div className="purchase-pulse-card">
          <span className="purchase-pulse-card-label">Unpaid Bills</span>
          <div className="purchase-pulse-card-val text-rose-700">{pulseMetrics.unpaidInvoicesCount}</div>
          <div className="purchase-pulse-card-sub">Supplier invoice obligations</div>
        </div>
        <div className="purchase-pulse-card">
          <span className="purchase-pulse-card-label">Settled Bills</span>
          <div className="purchase-pulse-card-val text-emerald-700">{pulseMetrics.paidInvoicesCount}</div>
          <div className="purchase-pulse-card-sub">Paid invoice vouchers</div>
        </div>
        <div className="purchase-pulse-card">
          <span className="purchase-pulse-card-label">Invoice Volume</span>
          <div className="purchase-pulse-card-val text-slate-900">
            ₹{pulseMetrics.invoicesVolume.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </div>
          <div className="purchase-pulse-card-sub">Total supplier liabilities</div>
        </div>
      </div>
    );
  }

  return (
    <div className="purchase-pulse-grid">
      <div className="purchase-pulse-card">
        <span className="purchase-pulse-card-label">Open Orders</span>
        <div className="purchase-pulse-card-val text-emerald-700">{pulseMetrics.openOrdersCount}</div>
        <div className="purchase-pulse-card-sub">Active procurement pipeline</div>
      </div>
      <div className="purchase-pulse-card">
        <span className="purchase-pulse-card-label">Pending Receipts</span>
        <div className="purchase-pulse-card-val text-blue-700">{pulseMetrics.pendingReceiptsCount}</div>
        <div className="purchase-pulse-card-sub">Awaiting warehouse arrival</div>
      </div>
      <div className="purchase-pulse-card">
        <span className="purchase-pulse-card-label">Unpaid Bills</span>
        <div className="purchase-pulse-card-val text-amber-700">{pulseMetrics.unpaidInvoicesCount}</div>
        <div className="purchase-pulse-card-sub">Supplier invoice obligations</div>
      </div>
      <div className="purchase-pulse-card">
        <span className="purchase-pulse-card-label">Total Volume</span>
        <div className="purchase-pulse-card-val text-slate-900">
          ₹{pulseMetrics.totalVolume.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
        </div>
        <div className="purchase-pulse-card-sub">Cumulative recorded value</div>
      </div>
    </div>
  );
};
