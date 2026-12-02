import React from 'react';
import { Button, Input, ConfirmModal } from '@geeksman/core-ui';
import { VariantCreateDrawer } from '@geeksman/catalogue';
import { SalesOrderVerificationModal } from './SalesOrderVerificationModal';
import { SalesOrderChatDrawer } from './SalesOrderChatDrawer';
import type { useSalesOrderForm } from '../hooks/useSalesOrderForm';

export interface SalesOrderQuickModalsProps {
  form: ReturnType<typeof useSalesOrderForm>;
}

export const SalesOrderQuickModals: React.FC<SalesOrderQuickModalsProps> = ({ form }) => {
  const {
    id,
    customerId,
    organisations,
    showAddProductModal,
    setShowAddProductModal,
    handleVariantCreated,
    showAddAddressModal,
    setShowAddAddressModal,
    addressModalType,
    newAddressLine1,
    setNewAddressLine1,
    newAddressLine2,
    setNewAddressLine2,
    newAddressCity,
    setNewAddressCity,
    newAddressState,
    setNewAddressState,
    newAddressPostalCode,
    setNewAddressPostalCode,
    handleQuickAddAddress,
    showVerificationModal,
    setShowVerificationModal,
    verificationReport,
    handleApplyLiveRatesAndProceed,
    handleProceedAsIs,
    showChatDrawer,
    setShowChatDrawer,
    salesOrderNumber,
    externalReference,
    showDiscardConfirm,
    setShowDiscardConfirm,
    performNavigateBack,
  } = form;

  return (
    <>
      <VariantCreateDrawer
        key={showAddProductModal ? 'create-variant-open' : 'create-variant-closed'}
        isOpen={showAddProductModal}
        onClose={() => setShowAddProductModal(false)}
        onSuccess={(newVariantId) => { void handleVariantCreated(newVariantId); }}
      />

      {showAddAddressModal && (
        <div className="so-modal-overlay">
          <div className="so-modal-card">
            <h4 style={{ margin: '0 0 1rem 0', fontWeight: 700, fontSize: '1.1rem', color: '#0f172a' }}>Add {addressModalType} Address</h4>
            <form onSubmit={handleQuickAddAddress} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <Input label="Address Line 1 *" value={newAddressLine1} onChange={(e) => setNewAddressLine1(e.target.value)} required />
              <Input label="Address Line 2" value={newAddressLine2} onChange={(e) => setNewAddressLine2(e.target.value)} />
              <Input label="City *" value={newAddressCity} onChange={(e) => setNewAddressCity(e.target.value)} required />
              <Input label="State *" value={newAddressState} onChange={(e) => setNewAddressState(e.target.value)} required />
              <Input label="Postal Code *" value={newAddressPostalCode} onChange={(e) => setNewAddressPostalCode(e.target.value)} required />
              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <Button type="button" variant="secondary" onClick={() => setShowAddAddressModal(false)}>Cancel</Button>
                <Button type="submit">Save Address</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <SalesOrderVerificationModal
        key={verificationReport ? 'so-verify-open' : 'so-verify-closed'}
        isOpen={showVerificationModal}
        report={verificationReport}
        onApplyLiveRatesAndProceed={handleApplyLiveRatesAndProceed}
        onProceedAsIs={handleProceedAsIs}
        onCancel={() => setShowVerificationModal(false)}
      />

      {id && (
        <SalesOrderChatDrawer
          key={id || 'order-chat'}
          order={{
            id: Number(id),
            order_number: salesOrderNumber,
            customer_name_snapshot: organisations.find((o) => String(o.id) === customerId)?.name || '',
            external_reference: externalReference,
          } as any}
          isOpen={showChatDrawer}
          onClose={() => setShowChatDrawer(false)}
        />
      )}

      <ConfirmModal
        key={showDiscardConfirm ? 'so-discard-open' : 'so-discard-closed'}
        isOpen={showDiscardConfirm}
        title="Discard unsaved changes?"
        message="You have unsaved changes on this sales order. Are you sure you want to leave?"
        confirmText="Discard"
        cancelText="Keep editing"
        variant="danger"
        onConfirm={performNavigateBack}
        onCancel={() => setShowDiscardConfirm(false)}
      />
    </>
  );
};
