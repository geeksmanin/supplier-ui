import React from 'react';
import { ConfirmModal } from '@geeksman/core-ui';
import { useRuleList } from '../hooks/useRuleList';
import { RuleListDesktop } from './RuleList.desktop';
import { RuleListMobile } from './RuleList.mobile';

export const RuleList: React.FC = () => {
  const {
    rules, loading, isMobile, search, statusFilter, page, totalCount, pageSize, setPageSize,
    deleteTarget, setDeleteTarget, handleSearchChange, handleStatusFilterChange, handlePageChange,
    handleToggleActive, handleDeleteConfirm, handleExportAll, onCreateClick, onEditClick, onViewLogs,
  } = useRuleList();

  return (
    <>
      {isMobile ? (
        <RuleListMobile
          rules={rules}
          loading={loading}
          search={search}
          onSearchChange={handleSearchChange}
          statusFilter={statusFilter}
          onStatusFilterChange={handleStatusFilterChange}
          onCreateClick={onCreateClick}
          onEditClick={onEditClick}
          onDeleteClick={setDeleteTarget}
          onToggleActive={handleToggleActive}
          onViewLogs={onViewLogs}
        />
      ) : (
        <RuleListDesktop
          rules={rules}
          loading={loading}
          search={search}
          onSearchChange={handleSearchChange}
          statusFilter={statusFilter}
          onStatusFilterChange={handleStatusFilterChange}
          onCreateClick={onCreateClick}
          onEditClick={onEditClick}
          onDeleteClick={setDeleteTarget}
          onToggleActive={handleToggleActive}
          onViewLogs={onViewLogs}
          page={page}
          totalCount={totalCount}
          onPageChange={handlePageChange}
          pageSize={pageSize}
          onPageSizeChange={setPageSize}
          onExportAll={handleExportAll}
        />
      )}

      {deleteTarget && (
        <ConfirmModal
          isOpen={true}
          title="Delete Automation Rule"
          message={`Are you sure you want to delete "${deleteTarget.name}"? This action cannot be undone.`}
          confirmText="Delete Rule"
          cancelText="Cancel"
          variant="danger"
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </>
  );
};
