import React from 'react';
import { Award, Info, MoreVertical, Building2 } from 'lucide-react';
import { OrganisationSelect } from '@geeksman/contacts';
import { CustomerOrganisationCell, CompetitorCell, SalesPersonCell, AssignedTeamCell, AssignedStaffCell } from './SubscriptionCells';
import { formatSubscriptionProductName } from '../utils/subscriptionPlan';

export const getSubscriptionColumns = (ctx: any) => {
  const {
    currentPage, pageSize, organisations, teams, staffList, availableBranches,
    getStatusStyle, getDaysLeft, setHoveredSub, menuAnchor, setMenuAnchor, onNavigate,
  } = ctx;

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
      ),
      exportValue: (val: string, row: any) => {
        const direct =
          row?.customer_name ||
          row?.customerName ||
          row?.organisation_name ||
          row?.organisationName ||
          row?.customer?.name ||
          row?.organisation?.name;
        if (direct) return String(direct);
        const match = (organisations || []).find(
          (o: any) =>
            String(o.id) === String(val) ||
            String(o.customer_id) === String(val) ||
            String(o.uuid) === String(val) ||
            String(o.organisation_id) === String(val) ||
            String(o.code) === String(val)
        );
        return match?.name || match?.display_name || match?.organisation_name || match?.company_name || val || 'Unassigned';
      }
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
      ),
      exportValue: (val: string, row: any) => {
        const target = val || row.assigned_team_id;
        if (row?.assigned_team_name) return String(row.assigned_team_name);
        const match = (teams || []).find((t: any) => String(t.id) === String(target));
        return match?.name || match?.team_name || target || 'Unassigned';
      }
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
      ),
      exportValue: (val: string, row: any) => {
        const target = val || row.assigned_staff_id;
        if (row?.assigned_staff_name) return String(row.assigned_staff_name);
        const match = (staffList || []).find((s: any) => String(s.id || s.contact_id) === String(target));
        return match?.display_name || `${match?.first_name || ''} ${match?.last_name || ''}`.trim() || match?.name || target || 'Unassigned';
      }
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
      ),
      exportValue: (val: string, row: any) => {
        const target = val || row.sales_person_id;
        if (row?.sales_person_name) return String(row.sales_person_name);
        const match = (staffList || []).find((s: any) => String(s.id || s.contact_id) === String(target));
        return match?.display_name || `${match?.first_name || ''} ${match?.last_name || ''}`.trim() || match?.name || target || '-';
      }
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
      ),
      exportValue: (val: string, row: any) => {
        const target = val || row.competitor_id;
        if (row?.competitor_name) return String(row.competitor_name);
        const match = (organisations || []).find((o: any) => String(o.id || o.uuid) === String(target));
        return match?.name || match?.display_name || target || '-';
      }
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
  return columns;
};
