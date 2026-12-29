import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useGRNList } from '../hooks/useGRNList';
import { GRNListDesktop } from './GRNList.desktop';
import { GRNListMobile } from './GRNList.mobile';
import { GRNSidebarPortal } from './GRNSidebarPortal';

export type { GRN } from './GRNList.types';

export const GRNList: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const grnProps = useGRNList();

  if (isDesktop) {
    return (
      <>
        <GRNListDesktop {...grnProps} />
        <GRNSidebarPortal {...grnProps} />
      </>
    );
  }

  return (
    <GRNListMobile
      data={data}
      total={total}
      loading={loading}
      currentPage={currentPage}
      setCurrentPage={setCurrentPage}
      pageSize={pageSize}
      setPageSize={setPageSize}
      searchVal={searchVal}
      setSearchVal={setSearchVal}
      completingId={completingId}
      fetchData={fetchData}
      openCreateFlow={openCreateFlow}
      openGrnDetail={openGrnDetail}
      handleCompleteGRN={handleCompleteGRN}
      showSidebar={showSidebar}
      closeSidebar={closeSidebar}
      sidebarMode={sidebarMode}
      wizardStep={wizardStep}
      activeGrn={activeGrn}
      saving={saving}
      addingItem={addingItem}
      headerForm={headerForm}
      setHeaderForm={setHeaderForm}
      itemForm={itemForm}
      setItemForm={setItemForm}
      handleCreateHeader={handleCreateHeader}
      handleAddItem={handleAddItem}
      handleRemoveItem={handleRemoveItem}
      locations={locations}
      variantsList={variantsList}
      variantBatches={variantBatches}
      itemPackings={itemPackings}
      selectedPackingKey={itemForm.packaging_key}
      updateSelectedPacking={(key) => setItemForm(prev => ({
        ...prev,
        packaging_key: key,
        quantity: prev.quantity > 0 ? prev.quantity : 1
      }))}
      computedFinalQuantity={computedFinalQuantity}
      quantityLabelSuffix={quantityLabelSuffix}
      fetchBatchesForVariant={fetchBatchesForVariant}
      handleVariantChange={handleVariantChange}
      handleCreateBatchOnTheFly={handleCreateBatchOnTheFly}
      fetchVariants={fetchVariants}
      suppliers={suppliers}
      purchaseOrders={purchaseOrders}
      supplierSelectConfig={asyncSupplierConfig}
      suppliersMap={asyncSuppliersMap}
      showNewSupplierForm={showNewSupplierForm}
      setShowNewSupplierForm={setShowNewSupplierForm}
      newSupplierName={newSupplierName}
      setNewSupplierName={setNewSupplierName}
      newSupplierCode={newSupplierCode}
      setNewSupplierCode={setNewSupplierCode}
      newSupplierPhone={newSupplierPhone}
      setNewSupplierPhone={setNewSupplierPhone}
      newSupplierEmail={newSupplierEmail}
      setNewSupplierEmail={setNewSupplierEmail}
      creatingSupplier={creatingSupplier}
      handleCreateSupplier={handleCreateSupplier}
      resolveLocLabel={resolveLocLabel}
      resolveBatchName={resolveBatchName}
      resolveVariantName={resolveVariantName}
      isDesktop={isDesktop}
      handleSubmitGRN={handleSubmitGRN}
      attachmentUrls={attachmentUrls}
      handleAttachmentChange={handleAttachmentChange}
      syncingAttachments={syncingAttachments}
    />
  );
};
