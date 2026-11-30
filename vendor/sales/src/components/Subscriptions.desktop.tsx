import React, { useMemo, useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { Button, DataTable, TableRowActions, Contacts3DIcon, apiClient, Select } from '@geeksman/core-ui';
import { OrganisationSelect } from '@geeksman/contacts';
import { RefreshCw, Award, Users, User, UserCheck, Ban, Trash2, Calendar, Building2, Key, Info, MoreVertical, Eye, Edit3 } from 'lucide-react';
import { SubscriptionsProps, SubscriptionAssignmentStatus } from './Subscriptions';
import { formatSubscriptionProductName } from '../utils/subscriptionPlan';

const isUUID = (str: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str || '');

export const CustomerOrganisationCell: React.FC<{
  val: string;
  row: any;
  organisations: any[];
}> = ({ val, row, organisations }) => {
  const navigate = useNavigate();

  const orgNameFromRow = row?.customer_name || row?.customerName || row?.organisation_name || row?.organisationName || row?.customer?.name || row?.organisation?.name;

  const matched = useMemo(() => {
    if (!val) return null;
    return (organisations || []).find((o: any) => 
      String(o.id) === String(val) || 
      String(o.customer_id) === String(val) ||
      String(o.uuid) === String(val) ||
      String(o.organisation_id) === String(val) ||
      String(o.code) === String(val)
    );
  }, [organisations, val]);

  const initialName = orgNameFromRow || matched?.name || matched?.display_name || matched?.organisation_name || matched?.company_name;

  if (initialName) {
    const targetOrgId = matched?.id || matched?.uuid || val;
    return (
      <div
        onClick={(e) => {
          e.stopPropagation();
          if (targetOrgId) navigate(`/contacts-organisations/${targetOrgId}/360`);
        }}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.45rem',
          cursor: 'pointer',
          color: '#2563eb',
          fontWeight: 700,
          textDecoration: 'none'
        }}
        onMouseEnter={(e) => (e.currentTarget.style.textDecoration = 'underline')}
        onMouseLeave={(e) => (e.currentTarget.style.textDecoration = 'none')}
        title={`Navigate to organisation ${initialName}`}
      >
        <Contacts3DIcon size={18} style={{ flexShrink: 0 }} />
        <span>{initialName}</span>
      </div>
    );
  }

  if (!val || isUUID(val)) {
    return <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>Unassigned</span>;
  }

  return <span>{val}</span>;
};

export const CompetitorCell: React.FC<{
  val: string;
  row: any;
  organisations: any[];
}> = ({ val, row, organisations }) => {
  const navigate = useNavigate();
  const compNameFromRow = row?.competitor_name || row?.competitorName;

  const matched = useMemo(() => {
    if (!val) return null;
    return (organisations || []).find((o: any) => 
      String(o.id) === String(val) || 
      String(o.uuid) === String(val) ||
      String(o.customer_id) === String(val) ||
      String(o.organisation_id) === String(val) ||
      String(o.code) === String(val) ||
      (val && o.name && String(o.name).toLowerCase() === String(val).toLowerCase())
    );
  }, [organisations, val]);

  const initialName = compNameFromRow || matched?.name || matched?.display_name || matched?.company_name;

  if (initialName && initialName !== '-') {
    const targetOrgId = matched?.id || matched?.uuid || val;
    const canNavigate = targetOrgId && (!isUUID(val) || matched);
    return (
      <div
        onClick={(e) => {
          e.stopPropagation();
          if (canNavigate && targetOrgId) {
            navigate(`/contacts-organisations/${targetOrgId}/360`);
          }
        }}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.45rem',
          cursor: canNavigate ? 'pointer' : 'default',
          color: canNavigate ? '#2563eb' : '#334155',
          fontWeight: 700,
          textDecoration: 'none'
        }}
        onMouseEnter={(e) => {
          if (canNavigate) e.currentTarget.style.textDecoration = 'underline';
        }}
        onMouseLeave={(e) => {
          if (canNavigate) e.currentTarget.style.textDecoration = 'none';
        }}
        title={canNavigate ? `Navigate to competitor ${initialName}` : initialName}
      >
        <Contacts3DIcon size={18} style={{ flexShrink: 0 }} />
        <span>{initialName}</span>
      </div>
    );
  }

  if (!val || isUUID(val) || val === '-') {
    return <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>-</span>;
  }

  return (
    <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 500 }}>
      {val}
    </span>
  );
};

export const SalesPersonCell: React.FC<{
  val: string;
  row: any;
}> = ({ val, row }) => {
  const staffNameFromRow = row?.sales_person_name || row?.salesPersonName;
  const [asyncResolvedName, setAsyncResolvedName] = useState<string | null>(null);

  useEffect(() => {
    if (staffNameFromRow || !val) return;

    let isCancelled = false;
    apiClient.get(`/contacts/${val}`)
      .then(res => {
        const data = res.data?.data || res.data;
        if (data && !isCancelled) {
          const name = data.display_name || `${data.first_name || ''} ${data.last_name || ''}`.trim() || data.name;
          if (name) setAsyncResolvedName(name);
        }
      })
      .catch(() => {});

    return () => {
      isCancelled = true;
    };
  }, [val, staffNameFromRow]);

  const displayName = staffNameFromRow || asyncResolvedName || val || '-';

  return (
    <span style={{ fontSize: '0.8rem', color: '#334155', fontWeight: 600 }}>
      {displayName}
    </span>
  );
};

export const AssignedTeamCell: React.FC<{
  val: string;
  row: any;
  teams: any[];
}> = ({ val, row, teams }) => {
  const teamNameFromRow = row?.assigned_team_name || row?.assignedTeamName;
  const foundTeam = (teams || []).find((t: any) => String(t.id) === String(val));
  const displayName = teamNameFromRow || foundTeam?.name || foundTeam?.team_name || (val ? `Team #${val.substring(0, 6)}` : null);

  if (!displayName) {
    return <span style={{ fontSize: '0.78rem', color: '#94a3b8', fontStyle: 'italic' }}>Unassigned</span>;
  }

  return (
    <span style={{
      fontSize: '0.78rem',
      color: '#4338ca',
      backgroundColor: '#eef2ff',
      border: '1px solid #e0e7ff',
      padding: '2px 8px',
      borderRadius: '6px',
      fontWeight: 600,
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px'
    }}>
      <Users size={12} />
      {displayName}
    </span>
  );
};

export const AssignedStaffCell: React.FC<{
  val: string;
  row: any;
  staffList: any[];
}> = ({ val, row, staffList }) => {
  const staffNameFromRow = row?.assigned_staff_name || row?.assignedStaffName;
  const foundStaff = (staffList || []).find((s: any) => String(s.id) === String(val) || String(s.contact_id) === String(val));
  const displayName = staffNameFromRow || (foundStaff ? (foundStaff.display_name || `${foundStaff.first_name || ''} ${foundStaff.last_name || ''}`.trim() || foundStaff.name) : (val ? `Teammate #${val.substring(0, 6)}` : null));

  if (!displayName) {
    return <span style={{ fontSize: '0.78rem', color: '#94a3b8', fontStyle: 'italic' }}>Unassigned</span>;
  }

  return (
    <span style={{
      fontSize: '0.78rem',
      color: '#0369a1',
      backgroundColor: '#f0f9ff',
      border: '1px solid #e0f2fe',
      padding: '2px 8px',
      borderRadius: '6px',
      fontWeight: 600,
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px'
    }}>
      <User size={12} />
      {displayName}
    </span>
  );
};

export const SubscriptionsDesktop: React.FC<SubscriptionsProps> = ({
  subscriptions,
  total,
  loading,
  filterStatus,
  setFilterStatus,
  assignmentStatus,
  setAssignmentStatus,
  searchQuery,
  setSearchQuery,
  currentPage,
  setCurrentPage,
  pageSize,
  setPageSize,
  columnFilters,
  setColumnFilters,
  organisations,
  teams = [],
  staffList = [],
  availableBranches = [],
  handleTriggerExpiryCheck,
  setIsImportOpen,
  handleDelete,
  handleCancel,
  handleRenew,
  handleAssign,
  handleView,
  fetchSubscriptions,
}) => {
  const navigate = useNavigate();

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

  useEffect(() => {
    const handleClickOutside = () => {
      setMenuAnchor(null);
    };
    const handleScroll = () => {
      setMenuAnchor(null);
    };
    window.addEventListener('click', handleClickOutside);
    window.addEventListener('scroll', handleScroll, true);
    return () => {
      window.removeEventListener('click', handleClickOutside);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, []);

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
  const columns = [
    { 
      key: 'sno', 
      label: 'S.No.', 
      width: '50px', 
      minWidth: '50px',
      maxWidth: '50px',
      align: 'center' as const,
      headerAlign: 'center' as const,
      render: (_v: any, _r: any, idx: number) => (
        <div style={{ textAlign: 'center', width: '100%', fontWeight: 700 }}>
          {(currentPage - 1) * pageSize + idx + 1}
        </div>
      )
    },
    { 
      key: 'subscription_name', 
      label: 'Subscription Product', 
      sortable: true,
      width: '200px',
      minWidth: '170px',
      maxWidth: '220px',
      filterType: 'text' as const,
      filterPlaceholder: 'Filter product...',
      render: (val: string, row: any) => {
        const displayName = formatSubscriptionProductName(val, row);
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
          loading={loading}
          columnFilters={columnFilters}
          setColumnFilters={setColumnFilters}
          onRowClick={(row) => {
            if (handleView) {
              handleView(row);
            } else {
              navigate(`/subscriptions/${row.id}${window.location.search}`);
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
                onClick={() => navigate('/subscriptions/new')}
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

      {/* Floating Hover Information Card */}
      {hoveredSub && typeof document !== 'undefined' && createPortal(
        <div
          style={{
            position: 'fixed',
            top: Math.min(hoveredSub.rect.bottom + 6, window.innerHeight - 300),
            left: Math.min(hoveredSub.rect.left, window.innerWidth - 350),
            zIndex: 99999,
            backgroundColor: '#ffffff',
            border: '1px solid #cbd5e1',
            borderRadius: '12px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.15), 0 10px 10px -5px rgba(0, 0, 0, 0.08)',
            padding: '14px 16px',
            width: '330px',
            pointerEvents: 'none',
            fontFamily: '"Outfit", "Inter", sans-serif',
            boxSizing: 'border-box'
          }}
        >
          {/* Header with Title & Status */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 800, color: '#0f172a', fontSize: '0.9rem' }}>
              <Award size={16} style={{ color: '#2563eb', flexShrink: 0 }} />
              <span style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {formatSubscriptionProductName(hoveredSub.row.subscription_name, hoveredSub.row)}
              </span>
            </div>
            <span style={{
              padding: '2px 8px',
              borderRadius: '9999px',
              fontSize: '0.7rem',
              fontWeight: 800,
              ...getStatusStyle(hoveredSub.row.status)
            }}>
              {hoveredSub.row.status}
            </span>
          </div>

          {/* Key-Value Details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.78rem' }}>
            {/* License Number */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Key size={12} /> License:
              </span>
              <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#1e293b' }}>
                {hoveredSub.row.license_number || '-'}
              </span>
            </div>

            {/* Customer / Org */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Building2 size={12} /> Customer:
              </span>
              <span style={{ fontWeight: 600, color: '#2563eb', maxWidth: '190px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {hoveredSub.row.customer_name || hoveredSub.row.organisation_name || organisations?.find((o: any) => String(o.id) === String(hoveredSub.row.customer_id))?.name || hoveredSub.row.customer_id || '-'}
              </span>
            </div>

            {/* Validity Period */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Calendar size={12} /> Validity:
              </span>
              <span style={{ color: '#334155', fontWeight: 600 }}>
                {formatDate(hoveredSub.row.start_date)} – {formatDate(hoveredSub.row.end_date)}
              </span>
            </div>

            {/* Days Remaining */}
            {hoveredSub.row.end_date && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Expires:</span>
                <span style={{
                  fontWeight: 700,
                  color: (getDaysLeft(hoveredSub.row.end_date) ?? 0) <= 0 ? '#dc2626' : (getDaysLeft(hoveredSub.row.end_date) ?? 0) <= 30 ? '#ca8a04' : '#16a34a'
                }}>
                  {(getDaysLeft(hoveredSub.row.end_date) ?? 0) <= 0
                    ? 'Expired'
                    : `${getDaysLeft(hoveredSub.row.end_date)} days remaining`}
                </span>
              </div>
            )}

            {/* Assigned Team */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Users size={12} /> Team:
              </span>
              <span style={{ fontWeight: 600, color: hoveredSub.row.assigned_team_id ? '#4338ca' : '#94a3b8' }}>
                {hoveredSub.row.assigned_team_name || teams?.find((t: any) => String(t.id) === String(hoveredSub.row.assigned_team_id))?.name || (hoveredSub.row.assigned_team_id ? 'Assigned' : 'Unassigned')}
              </span>
            </div>

            {/* Assigned Teammate */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <User size={12} /> Teammate:
              </span>
              <span style={{ fontWeight: 600, color: hoveredSub.row.assigned_staff_id ? '#0369a1' : '#94a3b8' }}>
                {hoveredSub.row.assigned_staff_name || staffList?.find((s: any) => String(s.id) === String(hoveredSub.row.assigned_staff_id) || String(s.contact_id) === String(hoveredSub.row.assigned_staff_id))?.display_name || (hoveredSub.row.assigned_staff_id ? 'Assigned' : 'Unassigned')}
              </span>
            </div>

            {/* Sales Person (if present) */}
            {(hoveredSub.row.sales_person_name || hoveredSub.row.sales_person_id) && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Sales Person:</span>
                <span style={{ fontWeight: 600, color: '#334155' }}>
                  {hoveredSub.row.sales_person_name || hoveredSub.row.sales_person_id}
                </span>
              </div>
            )}

            {/* Competitor (if present) */}
            {(hoveredSub.row.competitor_name || hoveredSub.row.competitor_id) && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Competitor:</span>
                <span style={{ fontWeight: 600, color: '#475569' }}>
                  {hoveredSub.row.competitor_name || organisations?.find((o: any) => String(o.id) === String(hoveredSub.row.competitor_id))?.name || hoveredSub.row.competitor_id}
                </span>
              </div>
            )}
          </div>

          {/* Quick Edit Hint */}
          <div style={{ marginTop: '10px', paddingTop: '8px', borderTop: '1px dashed #e2e8f0', fontSize: '0.7rem', color: '#94a3b8', textAlign: 'center' }}>
            Click row to view & edit full details
          </div>
        </div>,
        document.body
      )}

      {/* 3-Dots Action Popover Menu */}
      {menuAnchor && typeof document !== 'undefined' && createPortal(
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'fixed',
            top: Math.min(menuAnchor.rect.bottom + 4, window.innerHeight - 260),
            left: Math.max(16, Math.min(menuAnchor.rect.right - 190, window.innerWidth - 200)),
            zIndex: 99999,
            backgroundColor: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
            padding: '6px',
            minWidth: '185px',
            fontFamily: '"Outfit", "Inter", sans-serif',
            boxSizing: 'border-box'
          }}
        >
          {/* View Details */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              const row = menuAnchor.row;
              setMenuAnchor(null);
              if (handleView) handleView(row);
            }}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '9px',
              padding: '8px 10px',
              borderRadius: '6px',
              border: 'none',
              backgroundColor: 'transparent',
              color: '#1e293b',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'background-color 0.12s'
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f1f5f9')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <Eye size={15} style={{ color: '#2563eb' }} />
            <span>View Details</span>
          </button>

          {/* Edit Subscription */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              const row = menuAnchor.row;
              setMenuAnchor(null);
              navigate(`/subscriptions/${row.id}/edit${window.location.search}`);
            }}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '9px',
              padding: '8px 10px',
              borderRadius: '6px',
              border: 'none',
              backgroundColor: 'transparent',
              color: '#1e293b',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'background-color 0.12s'
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f1f5f9')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <Edit3 size={15} style={{ color: '#475569' }} />
            <span>Edit Subscription</span>
          </button>

          {/* Renew Subscription */}
          {handleRenew && menuAnchor.row.status !== 'CANCELLED' && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                const row = menuAnchor.row;
                setMenuAnchor(null);
                handleRenew(row);
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '9px',
                padding: '8px 10px',
                borderRadius: '6px',
                border: 'none',
                backgroundColor: 'transparent',
                color: '#1e293b',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'background-color 0.12s'
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f1f5f9')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <RefreshCw size={15} style={{ color: '#059669' }} />
              <span>Renew License</span>
            </button>
          )}

          {/* Assign Support */}
          {handleAssign && menuAnchor.row.status !== 'CANCELLED' && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                const row = menuAnchor.row;
                setMenuAnchor(null);
                handleAssign(row);
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '9px',
                padding: '8px 10px',
                borderRadius: '6px',
                border: 'none',
                backgroundColor: 'transparent',
                color: '#1e293b',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'background-color 0.12s'
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f1f5f9')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <UserCheck size={15} style={{ color: '#4f46e5' }} />
              <span>Assign Support</span>
            </button>
          )}

          {/* Divider */}
          <div style={{ height: '1px', backgroundColor: '#f1f5f9', margin: '4px 0' }} />

          {/* Cancel License */}
          {handleCancel && menuAnchor.row.status !== 'CANCELLED' && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                const row = menuAnchor.row;
                setMenuAnchor(null);
                handleCancel(row.id);
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '9px',
                padding: '8px 10px',
                borderRadius: '6px',
                border: 'none',
                backgroundColor: 'transparent',
                color: '#e11d48',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'background-color 0.12s'
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#fff1f2')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <Ban size={15} style={{ color: '#e11d48' }} />
              <span>Cancel License</span>
            </button>
          )}

          {/* Delete Subscription */}
          {handleDelete && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                const row = menuAnchor.row;
                setMenuAnchor(null);
                handleDelete(row.id);
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '9px',
                padding: '8px 10px',
                borderRadius: '6px',
                border: 'none',
                backgroundColor: 'transparent',
                color: '#dc2626',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'background-color 0.12s'
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#fef2f2')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <Trash2 size={15} style={{ color: '#dc2626' }} />
              <span>Delete</span>
            </button>
          )}
        </div>,
        document.body
      )}
    </div>
  );
};
