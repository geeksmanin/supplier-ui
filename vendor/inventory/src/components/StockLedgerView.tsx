import React from 'react';
import { StockLedgerDesktop } from './StockLedgerView.desktop';
import { StockLedgerMobile } from './StockLedgerView.mobile';
import { QuickStockVoucherModal } from './QuickStockVoucherModal';
import { useStockLedgerView } from '../hooks/useStockLedgerView';

export const StockLedgerView: React.FC = () => {
  const {
    isDesktop,
    dimensionType,
    setDimensionType,
    selectedAccountCode,
    setSelectedAccountCode,
    dimensionOptions,
    ledgerOptions,
    subView,
    setSubView,
    summaries,
    journalEntries,
    kpis,
    loading,
    fetchData,
    isQuickVoucherOpen,
    setIsQuickVoucherOpen,
    searchQuery,
    setSearchQuery,
    variantIdFilter,
    setVariantIdFilter,
    variantsList,
    locationsList,
    suppliersList,
    customersList,
    dateFrom,
    setDateFrom,
    dateTo,
    setDateTo,
    selectedSerialRow,
    setSelectedSerialRow,
    handleNavigateToPassport,
  } = useStockLedgerView();

  const sharedProps = {
    dimensionType,
    setDimensionType,
    selectedAccountCode,
    setSelectedAccountCode,
    dimensionOptions,
    ledgerOptions,
    subView,
    setSubView,
    summaries,
    journalEntries,
    kpis,
    loading,
    onRefresh: fetchData,
    onOpenPostVoucher: () => setIsQuickVoucherOpen(true),
    searchQuery,
    setSearchQuery,
    variantIdFilter,
    setVariantIdFilter,
    variantsList,
    dateFrom,
    setDateFrom,
    dateTo,
    setDateTo,
    selectedSerialRow,
    setSelectedSerialRow,
    onNavigateToPassport: handleNavigateToPassport,
  };

  return (
    <>
      {isDesktop ? (
        <StockLedgerDesktop {...sharedProps} />
      ) : (
        <StockLedgerMobile {...sharedProps} />
      )}

      <QuickStockVoucherModal
        isOpen={isQuickVoucherOpen}
        onClose={() => setIsQuickVoucherOpen(false)}
        onSuccess={fetchData}
        dimensionType={dimensionType}
        activeAccountCode={selectedAccountCode}
        locationsList={locationsList}
        suppliersList={suppliersList}
        customersList={customersList}
        variantsList={variantsList}
      />
    </>
  );
};
