import React, { useState, useEffect, useRef } from 'react';
import { OrganisationSelect } from '@geeksman/contacts';
import { PurchaseOrder3DIcon, Invoices3DIcon, useShortcutAction, useShortcutScope } from '@geeksman/core-ui';
import { 
  X, 
  FileText, 
  Receipt, 
  Trash2, 
  Search, 
  CheckCircle, 
  Loader2, 
  Package, 
  ShoppingCart,
  Plus,
  Minus
} from 'lucide-react';
import { useQuickPurchaseDeskForm } from '../../hooks/useQuickPurchaseDeskForm';
import { QuickPurchaseDeskModalProps } from './QuickPurchaseDeskModal';
import './PurchaseAgent.css';

export const QuickPurchaseDeskModalDesktop: React.FC<QuickPurchaseDeskModalProps> = (props) => {
  const { isOpen, onClose } = props;
  const {
    mode,
    setMode,
    selectedSupplier,
    setSelectedSupplier,
    items,
    voucherDate,
    setVoucherDate,
    docNumber,
    setDocNumber,
    isSaving,
    computedSummary,
    handleAddItem,
    handleUpdateItem,
    handleRemoveItem,
    searchVariants,
    handleSave,
  } = useQuickPurchaseDeskForm(props);

  const [itemQuery, setItemQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const searchWrapRef = useRef<HTMLDivElement>(null);

  // Debounced search for catalogue variants
  useEffect(() => {
    if (!itemQuery.trim()) {
      setSearchResults([]);
      setIsDropdownOpen(false);
      return;
    }

    setIsSearching(true);
    const timer = setTimeout(async () => {
      try {
        const results = await searchVariants(itemQuery.trim());
        setSearchResults(results);
        setIsDropdownOpen(true);
      } finally {
        setIsSearching(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [itemQuery, searchVariants]);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard shortcut listener (Esc to close, isolated in modal scope)
  useShortcutScope('modal:quick-purchase-desk', isOpen);
  useShortcutAction('modal.quick_purchase_desk.close', onClose, {
    scope: 'modal:quick-purchase-desk',
    defaultShortcut: 'escape',
    label: 'Close Quick Purchase Desk',
    allowInInput: true,
    enabled: isOpen,
  });

  if (!isOpen) return null;

  const handleSelectVariant = (v: any) => {
    handleAddItem({
      variant_id: String(v.id || v.variant_id),
      product_id: String(v.product_id || ''),
      product_name: v.variant_name || v.name || v.product_name || 'Item',
      sku_code: v.sku || v.sku_code || '',
      quantity: 1,
      packaging_name: 'Unit',
      packaging_size: 1,
      unit_price: Number(v.cost_price || v.purchase_rate || v.selling_price || 0),
      line_total: Number(v.cost_price || v.purchase_rate || v.selling_price || 0),
      batch_code: 'DEFAULT',
      tax_percent: Number(v.tax_rate || v.tax_percent || 0),
      tax_amount: 0,
      discount_percent: 0,
      discount_amount: 0,
    });
    setItemQuery('');
    setSearchResults([]);
    setIsDropdownOpen(false);
  };

  return (
    <div className="purchase-card-modal-backdrop" onClick={onClose}>
      <div 
        className="purchase-card-container"
        onClick={(e) => e.stopPropagation()}
      >
        {/* WhatsApp Card Header */}
        <div className="purchase-card-header">
          <div className="purchase-card-header-left">
            <div className={`purchase-card-header-icon ${mode === 'PO' ? 'po' : 'invoice'}`}>
              {mode === 'PO' ? <PurchaseOrder3DIcon size={22} /> : <Invoices3DIcon size={22} />}
            </div>
            <div>
              <h2 className="purchase-card-header-title">
                {mode === 'PO' ? 'New Purchase Order' : 'Record Purchase Invoice'}
              </h2>
              <p className="purchase-card-header-sub">
                {mode === 'PO' ? 'Issue order to supplier' : 'Record bill & auto-inward stock'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="purchase-card-close-btn"
            title="Close [Esc]"
          >
            <X size={18} />
          </button>
        </div>

        {/* Card Body */}
        <div className="purchase-card-body">
          {/* Mode Switcher */}
          <div className="purchase-card-mode-toggle">
            <button
              type="button"
              onClick={() => setMode('PO')}
              className={`purchase-card-mode-btn ${mode === 'PO' ? 'active-po' : ''}`}
            >
              <FileText size={13} />
              <span>Purchase Order</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('INVOICE')}
              className={`purchase-card-mode-btn ${mode === 'INVOICE' ? 'active-invoice' : ''}`}
            >
              <Receipt size={13} />
              <span>Purchase Invoice</span>
            </button>
          </div>

          {/* Supplier Picker */}
          <div className="purchase-card-field-group">
            <label className="purchase-card-field-label">
              <span>Supplier / Vendor</span>
              <span className="purchase-card-required">*</span>
            </label>
            <OrganisationSelect
              value={selectedSupplier ? selectedSupplier.value : ''}
              onChange={(val, orgRaw) => {
                const org: any = Array.isArray(orgRaw) ? orgRaw[0] : orgRaw;
                if (val && org) {
                  setSelectedSupplier({
                    value: String(org.id || val),
                    label: org.name || org.business_name || 'Supplier',
                    gstin: org.gstin || '',
                    phone: org.phone || '',
                    state: org.state || '',
                  });
                } else {
                  setSelectedSupplier(null);
                }
              }}
              baseFilter={{ organisationType: 'supplier' }}
              placeholder="Search or select supplier..."
              variant="form"
            />
            {selectedSupplier && (
              <div className="purchase-card-supplier-badge">
                <div style={{ fontWeight: 600 }}>{selectedSupplier.label}</div>
                {(selectedSupplier.gstin || selectedSupplier.phone || selectedSupplier.state) && (
                  <div className="purchase-card-supplier-meta">
                    {selectedSupplier.gstin && <span>GSTIN: {selectedSupplier.gstin}</span>}
                    {selectedSupplier.phone && <span>Ph: {selectedSupplier.phone}</span>}
                    {selectedSupplier.state && <span>State: {selectedSupplier.state}</span>}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Date Row */}
          <div className={mode === 'PO' ? 'purchase-card-2col-row' : 'purchase-card-field-group'}>
            <div className="purchase-card-field-group">
              <label className="purchase-card-field-label">Date</label>
              <input
                type="date"
                className="purchase-card-native-input"
                value={voucherDate}
                onChange={(e) => setVoucherDate(e.target.value)}
              />
            </div>
            {mode === 'PO' && (
              <div className="purchase-card-field-group">
                <label className="purchase-card-field-label">
                  PO Reference #
                </label>
                <input
                  type="text"
                  className="purchase-card-native-input"
                  placeholder="e.g. PO-2026-001"
                  value={docNumber}
                  onChange={(e) => setDocNumber(e.target.value)}
                />
              </div>
            )}
          </div>

          {/* Line Items Section */}
          <div className="purchase-card-field-group">
            <label className="purchase-card-field-label">
              <span>Items & Products</span>
              <span className="purchase-card-required">*</span>
            </label>

            {/* Search Input for adding variants */}
            <div className="purchase-card-search-wrap" ref={searchWrapRef}>
              <div className="purchase-card-search-bar">
                {isSearching ? (
                  <Loader2 size={15} className="animate-spin text-slate-400" />
                ) : (
                  <Search size={15} className="text-slate-400" />
                )}
                <input
                  type="text"
                  value={itemQuery}
                  onChange={(e) => setItemQuery(e.target.value)}
                  onFocus={() => {
                    if (searchResults.length > 0) setIsDropdownOpen(true);
                  }}
                  placeholder="Type product name or scan barcode to add..."
                />
                {itemQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setItemQuery('');
                      setSearchResults([]);
                      setIsDropdownOpen(false);
                    }}
                    className="text-slate-400 hover:text-slate-600 p-0.5"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Autocomplete Dropdown */}
              {isDropdownOpen && (
                <div className="purchase-card-search-dropdown">
                  {searchResults.length === 0 ? (
                    <div className="purchase-card-search-empty">
                      No matching products found
                    </div>
                  ) : (
                    searchResults.map((v) => (
                      <div
                        key={v.id || v.variant_id}
                        className="purchase-card-search-dropdown-item"
                        onClick={() => handleSelectVariant(v)}
                      >
                        <div className="purchase-card-search-item-info">
                          <span className="purchase-card-search-item-name">
                            {v.variant_name || v.name || v.product_name}
                          </span>
                          <span className="purchase-card-search-item-sku">
                            SKU: {v.sku || v.sku_code || 'N/A'} {v.barcode ? `• Barcode: ${v.barcode}` : ''}
                          </span>
                        </div>
                        <span className="purchase-card-search-item-rate">
                          ₹{Number(v.cost_price || v.purchase_rate || v.selling_price || 0).toFixed(2)}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Added Items List */}
            {items.length === 0 ? (
              <div className="purchase-card-empty-items">
                <ShoppingCart size={20} className="purchase-card-empty-items-icon" />
                <span>No items added yet. Search above to add items to this voucher.</span>
              </div>
            ) : (
              <div className="purchase-card-items-list">
                {items.map((item, idx) => (
                  <div key={item.id || item.variant_id || item.sku_code || `item_${idx}`} className="purchase-card-item-row">
                    <div className="purchase-card-item-info">
                      <div className="purchase-card-item-name">{item.product_name}</div>
                      {item.sku_code && (
                        <div className="purchase-card-item-sku">SKU: {item.sku_code}</div>
                      )}
                    </div>

                    <div className="purchase-card-item-controls">
                      {/* Quantity Stepper */}
                      <div className="purchase-card-qty-stepper">
                        <button
                          type="button"
                          className="purchase-card-stepper-btn"
                          onClick={() => {
                            if (item.quantity > 1) {
                              handleUpdateItem(idx, {
                                ...item,
                                quantity: item.quantity - 1,
                                line_total: (item.quantity - 1) * item.unit_price,
                              });
                            } else {
                              handleRemoveItem(idx);
                            }
                          }}
                          title="Decrease"
                        >
                          <Minus size={11} />
                        </button>
                        <span className="purchase-card-qty-val">{item.quantity}</span>
                        <button
                          type="button"
                          className="purchase-card-stepper-btn"
                          onClick={() => {
                            handleUpdateItem(idx, {
                              ...item,
                              quantity: item.quantity + 1,
                              line_total: (item.quantity + 1) * item.unit_price,
                            });
                          }}
                          title="Increase"
                        >
                          <Plus size={11} />
                        </button>
                      </div>

                      {/* Unit Price */}
                      <div className="purchase-card-price-wrap">
                        <span className="purchase-card-currency">₹</span>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          className="purchase-card-price-input"
                          value={item.unit_price || ''}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value) || 0;
                            handleUpdateItem(idx, {
                              ...item,
                              unit_price: val,
                              line_total: item.quantity * val,
                            });
                          }}
                        />
                      </div>

                      {/* Line Total */}
                      <span className="purchase-card-item-total">
                        ₹{(item.line_total || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>

                      {/* Delete */}
                      <button
                        type="button"
                        className="purchase-card-item-del-btn"
                        onClick={() => handleRemoveItem(idx)}
                        title="Remove item"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Financial Summary Card */}
          <div className="purchase-card-summary-box">
            <div className="purchase-card-summary-line">
              <span>Subtotal ({items.length} item{items.length === 1 ? '' : 's'})</span>
              <span>₹{(computedSummary.subtotal || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
            {Boolean(computedSummary.tax_total > 0) && (
              <div className="purchase-card-summary-line">
                <span>{computedSummary.isInterState ? 'Estimated IGST' : 'Estimated CGST + SGST'}</span>
                <span>+₹{(computedSummary.tax_total || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
            )}
            <div className="purchase-card-summary-divider" />
            <div className="purchase-card-summary-total">
              <span>Total Amount</span>
              <span className={mode === 'PO' ? 'text-emerald' : 'text-blue'}>
                ₹{(computedSummary.grand_total || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>

        {/* Card Footer */}
        <div className="purchase-card-footer">
          <button
            type="button"
            onClick={onClose}
            className="purchase-btn-card-cancel"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className={`purchase-btn-card-submit ${mode === 'PO' ? 'po' : 'invoice'}`}
          >
            {isSaving ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <>
                <CheckCircle size={14} />
                <span>{mode === 'PO' ? 'Create Purchase Order' : 'Save Invoice & Stock IN'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
