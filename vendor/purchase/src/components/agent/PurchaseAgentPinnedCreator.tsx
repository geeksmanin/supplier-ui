import React, { useState } from 'react';
import { Plus, X, ChevronUp, ShoppingBag, Receipt } from 'lucide-react';
import { PurchaseOrder3DIcon, Invoices3DIcon } from '@geeksman/core-ui';
import { QuickPurchaseOrderCard } from './orders/QuickPurchaseOrderCard';
import { QuickPurchaseInvoiceCard } from './invoices/QuickPurchaseInvoiceCard';

export interface PurchaseAgentPinnedCreatorProps {
  onSuccess?: () => void;
  className?: string;
  defaultMode?: 'PO' | 'INVOICE' | null;
  compact?: boolean;
  activeTab?: 'desk' | 'orders' | 'invoices';
  onSelectNewPO?: () => void;
  onSelectNewInvoice?: () => void;
}

export const PurchaseAgentPinnedCreator: React.FC<PurchaseAgentPinnedCreatorProps> = ({
  onSuccess,
  className = '',
  defaultMode = null,
  compact = false,
  activeTab = 'orders',
  onSelectNewPO,
  onSelectNewInvoice,
}) => {
  const [activeCreationMode, setActiveCreationMode] = useState<'PO' | 'INVOICE' | null>(defaultMode);

  const handleClickPinnedCard = () => {
    if ((activeTab === 'orders' || activeTab === 'desk') && onSelectNewPO) {
      onSelectNewPO();
      return;
    }
    if (activeTab === 'invoices' && onSelectNewInvoice) {
      onSelectNewInvoice();
      return;
    }
    // Fallback toggle for standalone inline mode
    setActiveCreationMode((prev) => (prev ? null : (activeTab === 'invoices' ? 'INVOICE' : 'PO')));
  };

  const handleClose = () => {
    setActiveCreationMode(null);
  };

  const handleComplete = (doc: any) => {
    setActiveCreationMode(null);
    onSuccess?.();
  };

  const isInvoice = activeTab === 'invoices';

  return (
    <div
      className={`purchase-agent-pinned-creator purchase-item-row purchase-pinned-row ${className}`}
    >
      {/* Pinned Card (Entry #0 matching Agent Stock & Document List Cards) */}
      <div
        onClick={handleClickPinnedCard}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleClickPinnedCard();
          }
        }}
        className={`purchase-desk-list-item purchase-pinned-container ${isInvoice ? 'invoice' : 'po'} ${compact ? 'compact' : ''}`}
      >
        <div className={`purchase-desk-list-icon ${isInvoice ? 'invoice' : 'po'}`}>
          {isInvoice ? <Invoices3DIcon size={22} /> : <PurchaseOrder3DIcon size={22} />}
        </div>

        <div className="purchase-desk-item-body">
          <div className="purchase-desk-item-header">
            <span className="purchase-desk-item-docnum purchase-pinned-title">
              {isInvoice ? '+ Record Purchase Invoice' : '+ New Purchase Order'}
            </span>
            <span className="purchase-pinned-badge">
              📌 PINNED
            </span>
          </div>

          <div
            className="purchase-desk-item-supplier"
            title={isInvoice ? 'Direct supplier bill intake & auto stock inwarding' : 'Instant PO creation with supplier & catalog autocomplete'}
          >
            {isInvoice
              ? 'Direct supplier bill intake & auto stock'
              : 'Instant PO creation with supplier & catalog'}
          </div>

          <div className="purchase-desk-item-footer">
            <span className="purchase-desk-item-date">
              {isInvoice ? 'Fast voucher intake' : 'Instant procurement draft'}
            </span>
            <span className="purchase-desk-item-amount purchase-pinned-action-text">
              + Create [F{isInvoice ? '3' : '2'}]
            </span>
          </div>
        </div>
      </div>

      {/* Fallback Inline Expanded Creation Drawer (if activeCreationMode is toggled) */}
      {activeCreationMode && (
        <div className="border-t border-slate-200 bg-slate-50 max-h-[75vh] overflow-y-auto p-3">
          <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-slate-200">
            <div className="flex items-center gap-1.5">
              {activeCreationMode === 'PO' ? (
                <ShoppingBag size={15} className="text-teal-700" />
              ) : (
                <Receipt size={15} className="text-blue-600" />
              )}
              <span className="text-[13px] font-bold text-slate-900">
                {activeCreationMode === 'PO' ? 'Draft New Purchase Order' : 'Record Direct Purchase Invoice'}
              </span>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="flex items-center gap-1 px-2 py-1 rounded-md border border-slate-300 bg-white text-slate-500 text-[11px] cursor-pointer"
            >
              <X size={13} />
              <span>Dismiss</span>
            </button>
          </div>

          {activeCreationMode === 'PO' ? (
            <QuickPurchaseOrderCard
              onClose={handleClose}
              onSuccess={handleComplete}
              fullWidth={true}
            />
          ) : (
            <QuickPurchaseInvoiceCard
              onClose={handleClose}
              onSuccess={handleComplete}
              fullWidth={true}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default PurchaseAgentPinnedCreator;
