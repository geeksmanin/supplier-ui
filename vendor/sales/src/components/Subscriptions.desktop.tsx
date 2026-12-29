import React, { useState } from 'react';
import { Button, DataTable, TableRowActions, Select } from '@geeksman/core-ui';
import { Plus, Upload, RefreshCw } from 'lucide-react';
import { SubscriptionsProps, SubscriptionAssignmentStatus } from './Subscriptions.types';
import { formatSubscriptionProductName } from './SubscriptionCells';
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
    getStatusStyle, getDaysLeft, setHoveredSub, setMenuAnchor, onNavigate,
  });
        return (
          <div
            onMouseEnter={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setHoveredSub({ row, rect });
            }}
            onMouseLeave={() => setHoveredSub(null)}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.45rem',
              cursor: 'pointer',
              whiteSpace: 'normal',
              wordBreak: 'break-word',
              overflowWrap: 'break-word',
              lineHeight: 1.35
            }}
            title={`Click to view ${displayName}`}
          >
            <Award size={15} style={{ color: '#2563eb', flexShrink: 0, marginTop: '2px' }} />
            <div style={{ flex: 1, minWidth: 0, wordBreak: 'break-word' }}>
              <span style={{ fontWeight: 700, color: '#1e293b' }}>{displayName}</span>
              <Info size={12} style={{ color: '#94a3b8', opacity: 0.6, display: 'inline', marginLeft: '4px', verticalAlign: 'middle' }} />
            </div>
          </div>
        );
      }
    },
    { 
      key: 'license_number', 
      label: 'License Credentials', 
      sortable: true,
      width: '140px',
      minWidth: '130px',
      filterType: 'text' as const,
      filterPlaceholder: 'Filter license...',
      render: (val: string, row: any) => (
        <span
          onMouseEnter={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setHoveredSub({ row, rect });
          }}
          onMouseLeave={() => setHoveredSub(null)}
          style={{ fontFamily: 'monospace', fontSize: '0.825rem', fontWeight: 700, color: '#475569', cursor: 'pointer' }}
        >
          {val}
        </span>
      )
    },
    {
      key: 'business_code',
      label: 'Branch',
      width: '100px',
      minWidth: '90px',
      filterType: 'select' as const,
      filterOptions: [
        { label: 'All Branches', value: '' },
        ...(availableBranches || []).map((b: any) => ({
          label: `${b.name || b.code} (${b.code})`,
          value: b.code
        }))
      ],
      render: (val: string, row: any) => {
        const branchCode = val || row.business_code || 'HQ';
        return (
          <span style={{
            fontSize: '0.75rem',
            fontWeight: 700,
            padding: '2px 8px',
            borderRadius: '6px',
            backgroundColor: '#f1f5f9',
            color: '#334155',
            border: '1px solid #e2e8f0',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px'
          }}>
            <Building2 size={12} style={{ color: '#64748b' }} />
            {branchCode}
          </span>
        );
      }
    },
    {
      key: 'customer_id',
      label: 'Customer / Organisation',
      filterRender: (columnFilters: Record<string, string>, setColumnFilters: (filters: any) => void) => (
        <OrganisationSelect
          value={columnFilters.customer_id || ''}
          onChange={(val) => {
            const nextVal = val ? (Array.isArray(val) ? String(val[0] || '') : String(val)) : '';
            setColumnFilters({
              ...columnFilters,
              customer_id: nextVal
            });
          }}
          placeholder="All Organisations"
          variant="filter"
          clearable
          style={{ width: '100%', minWidth: '150px', fontSize: '0.78rem' }}
        />
      ),
      render: (val: string, row: any) => (
        <CustomerOrganisationCell val={val} row={row} organisations={organisations} />
      )
    },
    {
      key: 'assigned_team_id',
      label: 'Assigned Team',
      filterType: 'select' as const,
      filterOptions: [
        { label: 'All Teams', value: '' },
        ...(teams || []).map((t: any) => ({ label: t.name || t.team_name, value: String(t.id) }))
      ],
      render: (val: string, row: any) => (
        <AssignedTeamCell val={val || row.assigned_team_id} row={row} teams={teams} />
      )
    },
    {
      key: 'assigned_staff_id',
      label: 'Teammate',
      filterType: 'select' as const,
      filterOptions: [
        { label: 'All Teammates', value: '' },
        ...(staffList || []).map((s: any) => ({ label: s.display_name || `${s.first_name || ''} ${s.last_name || ''}`.trim() || s.name, value: String(s.id || s.contact_id) }))
      ],
      render: (val: string, row: any) => (
        <AssignedStaffCell val={val || row.assigned_staff_id} row={row} staffList={staffList} />
      )
    },
    {
      key: 'sales_person_id',
      label: 'Sales Person',
      filterType: 'select' as const,
      filterOptions: [
        { label: 'All Sales Persons', value: '' },
        ...(staffList || []).map((s: any) => ({
          label: s.display_name || `${s.first_name || ''} ${s.last_name || ''}`.trim() || s.name || String(s.id),
          value: String(s.id || s.contact_id)
        }))
      ],
      render: (val: string, row: any) => (
        <SalesPersonCell val={val || row.sales_person_id} row={row} />
      )
    },
    {
      key: 'competitor_id',
      label: 'Competitor',
      width: '160px',
      minWidth: '140px',
      maxWidth: '175px',
      filterRender: (columnFilters: Record<string, string>, setColumnFilters: (filters: any) => void) => (
        <OrganisationSelect
          value={columnFilters.competitor_id || ''}
          onChange={(val) => {
            const nextVal = val ? (Array.isArray(val) ? String(val[0] || '') : String(val)) : '';
            setColumnFilters({
              ...columnFilters,
              competitor_id: nextVal
            });
          }}
          baseFilter={{ organisationType: 'COMPETITOR' }}
          placeholder="All Competitors"
          variant="filter"
          clearable
          style={{ width: '100%', minWidth: '110px', fontSize: '0.78rem' }}
        />
      ),
      render: (val: string, row: any) => (
        <CompetitorCell val={val || row.competitor_id} row={row} organisations={organisations} />
      )
    },
    {
      key: 'status',
      label: 'Status',
      filterType: 'select' as const,
      filterOptions: [
        { label: 'All Statuses', value: '' },
        { label: 'ACTIVE', value: 'ACTIVE' },
        { label: 'EXPIRING', value: 'EXPIRING' },
        { label: 'EXPIRED', value: 'EXPIRED' },
        { label: 'CANCELLED', value: 'CANCELLED' }
      ],
      render: (val: string) => (
        <span style={{
          padding: '3px 8px',
          borderRadius: '9999px',
          fontSize: '0.72rem',
          fontWeight: 800,
          display: 'inline-block',
          ...getStatusStyle(val)
        }}>
          {val}
        </span>
      )
    },
    {
      key: 'start_date',
      label: 'Start Date',
      filterType: 'date' as const,
      render: (val: string) => val ? new Date(val).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '-'
    },
    {
      key: 'end_date',
      label: 'Expires On',
      filterType: 'date' as const,
      render: (val: string) => val ? new Date(val).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '-'
    },
    {
      key: 'actions',
      label: 'Actions',
      width: '80px',
      minWidth: '70px',
      maxWidth: '90px',
      align: 'center' as const,
      headerAlign: 'center' as const,
      render: (_val: any, row: any) => (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              const rect = e.currentTarget.getBoundingClientRect();
              setMenuAnchor(menuAnchor?.row?.id === row.id ? null : { row, rect });
            }}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              border: menuAnchor?.row?.id === row.id ? '1.5px solid #2563eb' : '1px solid #cbd5e1',
              backgroundColor: menuAnchor?.row?.id === row.id ? '#eff6ff' : '#ffffff',
              color: menuAnchor?.row?.id === row.id ? '#2563eb' : '#475569',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.15s ease',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
            }}
            onMouseEnter={(e) => {
              if (menuAnchor?.row?.id !== row.id) {
                e.currentTarget.style.backgroundColor = '#f8fafc';
                e.currentTarget.style.borderColor = '#94a3b8';
                e.currentTarget.style.color = '#1e293b';
              }
            }}
            onMouseLeave={(e) => {
              if (menuAnchor?.row?.id !== row.id) {
                e.currentTarget.style.backgroundColor = '#ffffff';
                e.currentTarget.style.borderColor = '#cbd5e1';
                e.currentTarget.style.color = '#475569';
              }
            }}
            title="More Actions"
          >
            <MoreVertical size={16} />
          </button>
        </div>
      )
    }
  ];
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
