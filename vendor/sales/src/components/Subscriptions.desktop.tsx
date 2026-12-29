import React, { useState } from 'react';
import { Button, DataTable, TableRowActions, Select } from '@geeksman/core-ui';
import { Plus, Upload, RefreshCw } from 'lucide-react';
import { SubscriptionsProps, SubscriptionAssignmentStatus } from './Subscriptions.types';
import { formatSubscriptionProductName } from '../utils/subscriptionPlan';
import { getSubscriptionColumns } from './Subscriptions.columns';
import { SubscriptionPopovers } from './SubscriptionPopovers';
export const SubscriptionsDesktop: React.FC<SubscriptionsProps> = ({
  subscriptions, total, loading, filterStatus, setFilterStatus, assignmentStatus, setAssignmentStatus,
  searchQuery, setSearchQuery, currentPage, setCurrentPage, pageSize, setPageSize, columnFilters, setColumnFilters,
  organisations, teams = [], staffList = [], availableBranches = [], handleTriggerExpiryCheck, setIsImportOpen,
  handleDelete, handleCancel, handleRenew, handleAssign, handleView, fetchSubscriptions, onExportAll, onNavigate,
}) => {
  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return { backgroundColor: 'rgba(22, 163, 74, 0.1)', color: '#16a34a', border: '1px solid rgba(22, 163, 74, 0.2)' };
      case 'EXPIRING':
        return { backgroundColor: 'rgba(202, 138, 4, 0.1)', color: '#ca8a04', border: '1px solid rgba(202, 138, 4, 0.2)' };
      case 'EXPIRED':
        return { backgroundColor: 'rgba(220, 38, 38, 0.1)', color: '#dc2626', border: '1px solid rgba(220, 38, 38, 0.2)' };
      case 'CANCELLED':
        return { backgroundColor: 'rgba(100, 116, 139, 0.1)', color: '#64748b', border: '1px solid rgba(100, 116, 139, 0.2)' };
      default:
        return { backgroundColor: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1' };
    }
  };
  const [hoveredSub, setHoveredSub] = useState<{ row: any; rect: DOMRect } | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<{ row: any; rect: DOMRect } | null>(null);
  const getDaysLeft = (endDateStr: string) => {
    if (!endDateStr) return null;
    const end = new Date(endDateStr);
    const today = new Date();
    end.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    const diffTime = end.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };
  const formatDate = (dateStr: string) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };
  // Define DataTable Columns
  const columns = getSubscriptionColumns({
    currentPage, pageSize, organisations, teams, staffList, availableBranches,
    getStatusStyle, getDaysLeft, setHoveredSub, menuAnchor, setMenuAnchor, onNavigate,
  });
  const assignmentOptions = [
    { label: 'All Subscriptions', value: SubscriptionAssignmentStatus.All },
    { label: 'Assigned to My Team(s)', value: SubscriptionAssignmentStatus.AssignedToMyTeam },
    { label: 'Assigned to Me', value: SubscriptionAssignmentStatus.AssignedToMe },
    { label: 'Unassigned', value: SubscriptionAssignmentStatus.Unassigned }
  ];
  return (
    <div style={{ padding: '1rem 1.25rem', width: '100%', boxSizing: 'border-box', fontFamily: '"Outfit", "Inter", sans-serif', backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      {/* Main Datatable Container */}
      <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #f1f5f9', padding: '1rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.02)' }}>
        <DataTable
          columns={columns}
          data={subscriptions}
          searchVal={searchQuery}
          setSearchVal={setSearchQuery}
          pageSize={pageSize}
          setPageSize={setPageSize}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          totalItems={total}
          onExportAll={onExportAll}
          loading={loading}
          columnFilters={columnFilters}
          setColumnFilters={setColumnFilters}
          onRowClick={(row) => {
            if (handleView) {
              handleView(row);
            } else {
              onNavigate?.(`/subscriptions/${row.id}${window.location.search}`);
            }
          }}
          actionButton={
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{ minWidth: '180px' }}>
                <Select
                  options={assignmentOptions}
                  value={assignmentStatus}
                  onChange={(val) => setAssignmentStatus(Array.isArray(val) ? String(val[0]) : String(val))}
                  placeholder="Filter Scope / Assignment"
                />
              </div>
              <Button
                onClick={() => onNavigate?.('/subscriptions/new')}
                variant="primary"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontWeight: 800
                }}
              >
                + Add Subscription
              </Button>
              <Button
                onClick={() => setIsImportOpen(true)}
                variant="secondary"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  backgroundColor: '#ffffff',
                  border: '1.5px solid #e2e8f0',
                  color: '#334155',
                  fontWeight: 800
                }}
              >
                Import
              </Button>
              <Button
                onClick={fetchSubscriptions}
                variant="secondary"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  backgroundColor: '#ffffff',
                  border: '1.5px solid #e2e8f0',
                  color: '#334155',
                  fontWeight: 800
                }}
              >
                <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                Refresh
              </Button>
              <Button
                onClick={handleTriggerExpiryCheck}
                variant="secondary"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  backgroundColor: '#ffffff',
                  border: '1.5px solid #e2e8f0',
                  color: '#334155',
                  fontWeight: 800
                }}
              >
                Scan Expiry
              </Button>
            </div>
          }
        />
      </div>
      <SubscriptionPopovers
        hoveredSub={hoveredSub}
        menuAnchor={menuAnchor}
        setMenuAnchor={setMenuAnchor}
        organisations={organisations}
        teams={teams}
        staffList={staffList}
        formatSubscriptionProductName={formatSubscriptionProductName}
        getStatusStyle={getStatusStyle}
        getDaysLeft={getDaysLeft}
        formatDate={formatDate}
        onNavigate={onNavigate}
        handleView={handleView}
        handleRenew={handleRenew}
        handleAssign={handleAssign}
        handleCancel={handleCancel}
        handleDelete={handleDelete}
      />
    </div>
  );
};
