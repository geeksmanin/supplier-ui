import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useSerialPassport } from '../hooks/useSerialPassport';
import { SerialPassportViewDesktop } from './SerialPassportView.desktop';
import { SerialPassportViewMobile } from './SerialPassportView.mobile';

export const SerialPassportView: React.FC = () => {
  const hook = useSerialPassport();
  const isDesktop = useMediaQuery('(min-width: 768px)');

  const viewProps = {
    barcode: hook.barcode,
    setBarcode: hook.setBarcode,
    searchVal: hook.searchVal,
    setSearchVal: hook.setSearchVal,
    statusFilter: hook.statusFilter,
    setStatusFilter: hook.setStatusFilter,
    serials: hook.serials,
    total: hook.total,
    listLoading: hook.listLoading,
    currentPage: hook.currentPage,
    setCurrentPage: hook.setCurrentPage,
    pageSize: hook.pageSize,
    setPageSize: hook.setPageSize,
    fetchSerials: hook.fetchSerials,
    onExportAll: hook.onExportAll,
    passportLoading: hook.passportLoading,
    passportData: hook.passportData,
    error: hook.error,
    onSearch: hook.handleSearch,
    onResetFilters: hook.resetAllFilters,
    onClearSelected: hook.clearSelectedPassport,
  };

  return isDesktop ? <SerialPassportViewDesktop {...viewProps} /> : <SerialPassportViewMobile {...viewProps} />;
};

export default SerialPassportView;
