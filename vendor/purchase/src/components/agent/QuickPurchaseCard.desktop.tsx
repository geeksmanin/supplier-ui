import React from 'react';
import { OrganisationSelect } from '@geeksman/contacts';
import {
  FastVoucherCard,
  PurchaseOrder3DIcon,
  Invoices3DIcon,
} from '@geeksman/core-ui';
import { FileText, Receipt } from 'lucide-react';
import type { QuickPurchaseCardViewProps } from './QuickPurchaseCard';
import './PurchaseAgent.css';

export const QuickPurchaseCardDesktop: React.FC<QuickPurchaseCardViewProps> = ({
  onClose,
  className,
  fullWidth = true,
  fullHeight = false,
  maxWidth = '100%',
  form,
}) => {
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
    documentDiscountAmount,
    setDocumentDiscountAmount,
    documentDiscountPercent,
    setDocumentDiscountPercent,
    shippingCharges,
    setShippingCharges,
    otherCharges,
    setOtherCharges,
    isRoundOffEnabled,
    setIsRoundOffEnabled,
    computedSummary,
    companyGstin,
    handleAddItem,
    handleUpdateItem,
    handleRemoveItem,
    handleSearchSuppliers,
    handleSave,
    resolveTaxRate,
  } = form;

  return (
    <div
      className={`purchase-card-embedded-wrapper ${className || ''}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: fullWidth ? 'stretch' : 'center',
        justifyContent: 'flex-start',
        width: '100%',
        height: fullHeight ? '100%' : undefined,
        flex: fullHeight ? 1 : undefined,
        boxSizing: 'border-box',
      }}
    >
      <FastVoucherCard
        partyRole="supplier"
        voucherType={mode === 'PO' ? 'purchase_order' : 'purchase_invoice'}
        documentTitle={mode === 'PO' ? 'New Purchase Order' : 'Record Purchase Invoice'}
        voucherNumber={mode === 'INVOICE' ? docNumber : undefined}
        onVoucherNumberChange={mode === 'INVOICE' ? setDocNumber : undefined}
        voucherNumberLabel="Supplier Bill / Invoice #"
        voucherNumberPlaceholder="e.g. INV-98214"
        voucherDate={voucherDate}
        onVoucherDateChange={setVoucherDate}
        status={mode === 'PO' ? 'DRAFT' : 'CONFIRMED'}
        companyGstin={companyGstin}
        summary={computedSummary}
        documentDiscountAmount={documentDiscountAmount}
        documentDiscountPercent={documentDiscountPercent}
        onDocumentDiscountChange={(amt, pct) => {
          setDocumentDiscountAmount(amt);
          setDocumentDiscountPercent(pct);
        }}
        shippingCharges={shippingCharges}
        onShippingChargesChange={setShippingCharges}
        otherCharges={otherCharges}
        onOtherChargesChange={setOtherCharges}
        isRoundOffEnabled={isRoundOffEnabled}
        onRoundOffToggle={setIsRoundOffEnabled}
        partyConfig={{
          label: 'Supplier / Vendor',
          placeholder: 'Search supplier organization...',
          onSearch: handleSearchSuppliers,
          renderPartySelect: () => (
            <OrganisationSelect
              value={selectedSupplier?.value || ''}
              baseFilter={{ organisationType: 'supplier', status: 'ACTIVE' }}
              onChange={(val: any, org?: any) => {
                if (val && org) {
                  setSelectedSupplier({
                    value: String(val),
                    label: org.name || org.display_name || org.trade_name || 'Supplier',
                    gstin: org.tax_number || org.gstin || '',
                    meta: {
                      billing_address: org.addresses?.[0] ? `${org.addresses[0].address_line1 || ''}, ${org.addresses[0].city || ''}` : '',
                    },
                  });
                } else if (val) {
                  setSelectedSupplier({
                    value: String(val),
                    label: `Supplier #${val}`,
                  });
                } else {
                  setSelectedSupplier(null);
                }
              }}
              placeholder="Search supplier organization..."
            />
          ),
        }}
        selectedParty={selectedSupplier}
        onPartySelect={setSelectedSupplier}
        items={items}
        onAddItem={handleAddItem}
        onUpdateItem={handleUpdateItem}
        onRemoveItem={handleRemoveItem}
        catalogConfig={{
          placeholder: '⚡ Type Product Name, SKU, Barcode (Press F4)...',
          searchEndpoint: '/catalogue/variants',
          productEndpoint: '/catalogue/products',
          resolveTaxRate,
        }}
        batchMode={mode === 'INVOICE' ? 'create' : 'none'}
        onSave={handleSave}
        onClose={onClose}
        onCancel={onClose}
        isSaving={isSaving}
        saveButtonLabel={mode === 'PO' ? 'Create Purchase Order (F10)' : 'Record Invoice & Inward Stock (F10)'}
        modeOptions={[
          { key: 'PO', label: 'Purchase Order', icon: <FileText size={13} /> },
          { key: 'INVOICE', label: 'Purchase Invoice', icon: <Receipt size={13} /> },
        ]}
        activeMode={mode}
        onModeChange={(m) => setMode(m as any)}
        icon={mode === 'PO' ? <PurchaseOrder3DIcon size={22} /> : <Invoices3DIcon size={22} />}
        accentColor={mode === 'PO' ? '#008069' : '#0284C7'}
        maxWidth={maxWidth}
        fullWidth={fullWidth}
        fullHeight={fullHeight}
      />
    </div>
  );
};
