import React, { useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DataTable, Button, Contacts3DIcon, useBranch } from '@geeksman/core-ui';
import { ExternalLink } from 'lucide-react';
import { Quotation } from './QuotationList';
import { CreateWithMaxxDesktopAction } from './CreateWithMaxxAction';
import { QuotationRowActions } from './QuotationRowActions';
import {
  getQuotationStatusBadgeStyle,
  formatQuotationStatus,
  QUOTATION_STATUS_TABS,
  QUOTATION_FILTER_OPTIONS,
  isQuotationConvertible,
} from '../utils/quotationStatus';

interface QuotationListDesktopProps {
  data: Quotation[];
  total: number;
  statusCounts?: Record<string, number>;
  loading: boolean;
  onRefresh?: () => void;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  pageSize: number;
  setPageSize: (size: number) => void;
  searchVal: string;
  setSearchVal: (val: string) => void;
  columnFilters: Record<string, string>;
  setColumnFilters: (filters: Record<string, string>) => void;
  customDateStart?: string;
  setCustomDateStart?: (val: string) => void;
  customDateEnd?: string;
  setCustomDateEnd?: (val: string) => void;
  organisations: any[];
  orgMap?: Record<string, { name: string }>;
  handleViewVersions: (number: string) => void;
  showVersionModal: boolean;
  setShowVersionModal: (show: boolean) => void;
  selectedQuotationNum: string;
  versionsList: Quotation[];
  onOpenCreateModal?: () => void;
  onOpenConvertModal?: (quotation: Quotation) => void;
}

const STATUS_TABS = QUOTATION_STATUS_TABS;

export const QuotationListDesktop: React.FC<QuotationListDesktopProps> = ({
  data,
  total,
  statusCounts,
  loading,
  currentPage,
  setCurrentPage,
  pageSize,
  setPageSize,
  searchVal,
  setSearchVal,
  columnFilters,
  setColumnFilters,
  customDateStart = '',
  setCustomDateStart,
  customDateEnd = '',
  setCustomDateEnd,
  organisations,
  orgMap,
  handleViewVersions,
  showVersionModal,
  setShowVersionModal,
  selectedQuotationNum,
  versionsList,
  onOpenCreateModal,
  onOpenConvertModal,
  onRefresh
}) => {
  const navigate = useNavigate();
  const startDateInputRef = useRef<HTMLInputElement>(null);
  const { activeBranch, isMultiBranch, availableBranches } = useBranch();

  useEffect(() => {
    if (columnFilters.quotation_date === 'custom') {
      const timer = setTimeout(() => {
        if (startDateInputRef.current && typeof startDateInputRef.current.showPicker === 'function') {
          try {
            startDateInputRef.current.showPicker();
          } catch (e) {
            console.error('Failed to trigger native showPicker:', e);
          }
        }
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [columnFilters.quotation_date]);

  const columns = [
    { key: 'sno', label: 'S.No.', width: '70px', align: 'center' as const, render: (_v: any, _r: any, idx: number) => (currentPage - 1) * pageSize + idx + 1 },
    { key: 'quotation_number', label: 'Quotation Number', sortable: true, filterType: 'text' as const, filterPlaceholder: 'Search number...' },
    { key: 'version', label: 'Version' },
    ...(activeBranch === 'ALL' || isMultiBranch ? [{
      key: 'business_code',
      label: 'Branch',
      sortable: true,
      filterType: 'select' as const,
      filterOptions: [
        { label: 'All Branches', value: '' },
        ...(availableBranches || []).map((b: any) => ({ label: `[${b.code}] ${b.name}`, value: b.code }))
      ],
      render: (_val: any, row: Quotation) => (
        <span style={{
          fontSize: '0.75rem',
          padding: '2px 8px',
          borderRadius: '6px',
          fontWeight: 700,
          backgroundColor: '#eff6ff',
          color: '#2563eb',
          border: '1px solid #bfdbfe'
        }}>
          [{row.business_code || 'HQ'}]
        </span>
      )
    }] : []),
    {
      key: 'customer_name_snapshot',
      label: 'Customer / Organisation',
      filterType: 'text' as const,
      filterPlaceholder: 'Filter customer...',
      render: (_val: any, row: Quotation) => {
        const name = row.customer_name_snapshot || orgMap?.[row.customer_id]?.name || organisations.find(o => String(o.id) === String(row.customer_id))?.name || (row.customer_id ? `Customer #${row.customer_id}` : '-');
        if (row.customer_id) {
          return (
            <span
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/contacts-organisations/${row.customer_id}/360`);
              }}
              style={{
                fontWeight: 600,
                color: '#2563eb',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
              }}
              title={`View ${name} in Organisation Profile`}
              onMouseEnter={(e) => { e.currentTarget.style.textDecoration = 'underline'; }}
              onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'none'; }}
            >
              <Contacts3DIcon size={18} />
              <span>{name}</span>
              <ExternalLink size={13} style={{ opacity: 0.7 }} />
            </span>
          );
        }
        return (
          <span style={{ fontWeight: 600, color: '#1e293b', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <Contacts3DIcon size={18} />
            <span>{name}</span>
          </span>
        );
      }
    },
    {
      key: 'total_amount',
      label: 'Total Amount',
      filterType: 'text' as const,
      filterPlaceholder: 'Min amount...',
      render: (val: number) => `₹ ${Number(val || 0).toFixed(2)}`
    },
    {
      key: 'quotation_date',
      label: 'Quotation Date',
      filterType: 'select' as const,
      filterOptions: [
        { label: 'Last 1 Day', value: '1day' },
        { label: 'Last 1 Week', value: '1week' },
        { label: 'Last 1 Month', value: '1month' },
        { label: 'Last 1 Year', value: '1year' },
        { label: 'Custom Date Range', value: 'custom' }
      ],
      render: (val: string) => val ? new Date(val).toLocaleDateString() : '-'
    },
    {
      key: 'status',
      label: 'Status',
      filterType: 'select' as const,
      filterOptions: STATUS_TABS.map(tab => {
        const count = tab.value ? (statusCounts?.[tab.value] ?? 0) : (statusCounts?.['ALL'] ?? total);
        return {
          label: tab.value ? `${tab.label} (${count})` : `All Status (${count})`,
          value: tab.value
        };
      }),
      render: (val: string) => {
        const style = getQuotationStatusBadgeStyle(val || 'NEW');
        return (
          <span style={{
            fontSize: '0.75rem',
            padding: '0.2rem 0.55rem',
            backgroundColor: style.bg,
            color: style.color,
            border: `1px solid ${style.border}`,
            borderRadius: '6px',
            fontWeight: 700
          }}>
            {formatQuotationStatus(val)}
          </span>
        );
      }
    },
    {
      key: 'actions',
      label: 'Actions',
      width: '70px',
      align: 'center' as const,
      render: (_v: any, row: Quotation) => (
        <QuotationRowActions
          row={row}
          onConvert={onOpenConvertModal}
          onViewVersions={handleViewVersions}
          onView={(id) => navigate(`/sales-quotations/${id}${window.location.search}`)}
          onEdit={(id) => navigate(`/sales-quotations/${id}/edit${window.location.search}`)}
        />
      )
    }
  ];

  const customDateFilters = columnFilters.quotation_date === 'custom' && setCustomDateStart && setCustomDateEnd && (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', border: '1px solid #e2e8f0', padding: '0.25rem 0.5rem', borderRadius: '8px', backgroundColor: '#f8fafc' }}>
      <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#475569' }}>Custom Date:</span>
      <input
        ref={startDateInputRef}
        type="date"
        value={customDateStart}
        onChange={(e) => setCustomDateStart(e.target.value)}
        style={{ padding: '0.25rem', fontSize: '0.75rem', border: '1px solid #cbd5e1', borderRadius: '4px' }}
      />
      <span style={{ fontSize: '0.75rem', color: '#64748b' }}>to</span>
      <input
        type="date"
        value={customDateEnd}
        onChange={(e) => setCustomDateEnd(e.target.value)}
        style={{ padding: '0.25rem', fontSize: '0.75rem', border: '1px solid #cbd5e1', borderRadius: '4px' }}
      />
    </div>
  );

  return (
    <div style={{ padding: '0.5rem 0', fontFamily: 'Inter, sans-serif', backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      <div style={{ backgroundColor: '#ffffff', borderRadius: '14px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', overflow: 'hidden', padding: '1rem' }}>
        {/* Status Quick Filter Bar */}
        <div style={{
          display: 'flex',
          gap: '0.5rem',
          alignItems: 'center',
          flexWrap: 'wrap',
          marginBottom: '0.85rem',
          paddingBottom: '0.75rem',
          borderBottom: '1px solid #f1f5f9'
        }}>
          {STATUS_TABS.map((tab) => {
            const isActive = (columnFilters.status || '') === tab.value;
            const count = tab.value ? (statusCounts?.[tab.value] ?? 0) : (statusCounts?.['ALL'] ?? total);
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => {
                  const next = { ...columnFilters };
                  if (tab.value) next.status = tab.value;
                  else delete next.status;
                  setColumnFilters(next);
                }}
                style={{
                  padding: '0.35rem 0.85rem',
                  borderRadius: '20px',
                  fontSize: '0.8rem',
                  fontWeight: isActive ? 700 : 500,
                  border: isActive ? `1.5px solid ${tab.border || '#3b82f6'}` : '1px solid #e2e8f0',
                  backgroundColor: isActive ? (tab.bg || '#eff6ff') : '#ffffff',
                  color: isActive ? (tab.color || '#1d4ed8') : '#64748b',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease-in-out',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  boxShadow: isActive ? '0 1px 2px rgba(0,0,0,0.05)' : 'none'
                }}
              >
                {tab.value === 'DRAFT' && '📝 '}
                {tab.value === 'SENT' && '📤 '}
                {tab.value === 'REVISED' && '🔄 '}
                {tab.value === 'ACCEPTED' && '✅ '}
                {tab.value === 'DECLINED' && '❌ '}
                {tab.value === 'CANCELLED' && '🚫 '}
                <span>{tab.label}</span>
                <span style={{
                  marginLeft: '0.35rem',
                  padding: '0.1rem 0.45rem',
                  fontSize: '0.75rem',
                  borderRadius: '10px',
                  backgroundColor: isActive ? 'rgba(0,0,0,0.08)' : '#f1f5f9',
                  color: isActive ? 'inherit' : '#64748b',
                  fontWeight: 600,
                }}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <DataTable
          columns={columns}
          data={data}
          searchVal={searchVal}
          setSearchVal={setSearchVal}
          pageSize={pageSize}
          setPageSize={setPageSize}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          totalItems={total}
          loading={loading}
          columnFilters={columnFilters}
          setColumnFilters={setColumnFilters}
          filterDropdowns={customDateFilters}
          onRowClick={(row) => navigate(`/sales-quotations/${row.id}${window.location.search}`)}
          actionButton={
            <CreateWithMaxxDesktopAction
              entityType="quotations"
              createLabel="+ Create Quotation"
              createPath="/sales-quotations/new"
              organisations={organisations}
              onRefresh={onRefresh}
            />
          }
        />
      </div>

      {showVersionModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(8px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1100 }}>
          <div style={{ backgroundColor: '#ffffff', padding: '2rem', borderRadius: '12px', width: '700px', maxHeight: '80vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800 }}>Version History - {selectedQuotationNum}</h3>
              <button onClick={() => setShowVersionModal(false)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#94a3b8' }}>&times;</button>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              {versionsList.map((ver) => (
                <div key={ver.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', backgroundColor: ver.is_active ? '#f0fdf4' : '#f8fafc', borderRadius: '8px', border: ver.is_active ? '1px solid #bbf7d0' : '1px solid #e2e8f0' }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>Version {ver.version} {ver.is_active && <span style={{ fontSize: '0.7rem', color: '#16a34a', backgroundColor: '#dcfce7', padding: '0.1rem 0.4rem', borderRadius: '4px', marginLeft: '0.5rem' }}>Active</span>}</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Date: {new Date(ver.quotation_date).toLocaleDateString()}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 700 }}>₹ {ver.total_amount.toFixed(2)}</div>
                    <div style={{ fontSize: '0.75rem', color: '#475569' }}>Status: {ver.status}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
