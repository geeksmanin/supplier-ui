import React from 'react';
import { DataTable, Button } from '@geeksman/core-ui';
import { formatNullableString, formatNullableTime, type GRN } from './GRNListTypes';
import { GRNListRowMenu } from './GRNListRowMenu';

type NullableString = string | { String: string; Valid: boolean } | null;

interface GRNListDesktopProps {
  data: GRN[];
  total: number;
  loading: boolean;
  currentPage: number;
  setCurrentPage: (val: number) => void;
  pageSize: number;
  setPageSize: (val: number) => void;
  searchVal: string;
  setSearchVal: (val: string) => void;
  fetchData: () => void;
  onExportAll?: () => Promise<GRN[]>;
  openCreateFlow: () => void;
  openGrnDetail: (grn: GRN) => void;
  GRN_STATUS_DRAFT: string;
  GRN_STATUS_COMPLETED: string;
  SOURCE_ENTITY_TYPE_PURCHASE_ORDER: string;
}

export const GRNListDesktop: React.FC<GRNListDesktopProps> = ({
  data,
  total,
  loading,
  currentPage,
  setCurrentPage,
  pageSize,
  setPageSize,
  searchVal,
  setSearchVal,
  fetchData,
  onExportAll,
  openCreateFlow,
  openGrnDetail,
  GRN_STATUS_DRAFT,
  GRN_STATUS_COMPLETED,
  SOURCE_ENTITY_TYPE_PURCHASE_ORDER
}) => {
  const resolveSourceLabel = (row: GRN): string => {
    if (row.source_document) {
      const type = row.source_document.entity_type === SOURCE_ENTITY_TYPE_PURCHASE_ORDER ? 'PO' : 'Transfer';
      return `${type}: ${row.source_document.display_entity_id || row.source_document.entity_id}`;
    }
    return row.supplier_name ? `Supplier: ${formatNullableString(row.supplier_name)}` : 'Direct Receipt';
  };

  const columns = [
    {
      key: 'grn_number',
      label: 'GRN Number',
      sortable: true,
      render: (val: string, row: GRN) => (
        <button
          type="button"
          onClick={() => openGrnDetail(row)}
          style={{
            background: 'none',
            border: 'none',
            padding: 0,
            margin: 0,
            color: '#2563eb',
            fontWeight: 600,
            cursor: 'pointer',
            textDecoration: 'underline',
            textUnderlineOffset: '2px',
            fontSize: 'inherit'
          }}
        >
          {val || '-'}
        </button>
      )
    },
    {
      key: 'source',
      label: 'Source',
      render: (_: unknown, row: GRN) => resolveSourceLabel(row)
    },
    {
      key: 'status',
      label: 'Status',
      render: (val: string) => {
        let bg = '#e0f2fe';
        let fg = '#0284c7';
        if (val === 'completed') {
          bg = '#dcfce7';
          fg = '#16a34a';
        } else if (val === 'cancelled') {
          bg = '#fee2e2';
          fg = '#dc2626';
        } else if (val === 'pending_approval') {
          bg = '#fef9c3';
          fg = '#ca8a04';
        }
        return (
          <span style={{
            backgroundColor: bg,
            color: fg,
            padding: '2px 8px',
            borderRadius: '12px',
            fontWeight: 600,
            fontSize: '0.8rem',
            textTransform: 'uppercase'
          }}>{val.replace('_', ' ')}</span>
        );
      }
    },
    {
      key: 'pass_quantity',
      label: 'Pass Qty',
      render: (_: unknown, row: GRN) => (
        <span style={{ fontSize: '0.85rem', color: '#475569' }}>
          {row.pass_quantity}
        </span>
      )
    },
    {
      key: 'fail_quantity',
      label: 'Fail Qty',
      render: (_: unknown, row: GRN) => (
        <span style={{ fontSize: '0.85rem', color: '#475569' }}>
          {row.fail_quantity}
        </span>
      )
    },
    {
      key: 'created_at',
      label: 'Created At',
      render: (_: unknown, row: GRN) => (
        <span style={{ fontSize: '0.85rem', color: '#475569', whiteSpace: 'nowrap' }}>
          {formatNullableTime(row.created_at)}
        </span>
      )
    },
    {
      key: 'created_by',
      label: 'Created By',
      render: (_: unknown, row: GRN) => (
        <span style={{ fontSize: '0.85rem', color: '#475569' }}>
          {formatNullableString(row.created_by) || '—'}
        </span>
      )
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'center' as const,
      width: '88px',
      render: (_: unknown, row: GRN) => (
        <GRNListRowMenu
          row={row}
          draftStatus={GRN_STATUS_DRAFT}
          onAddItems={openGrnDetail}
        />
      )
    }
  ];

  return (
    <div style={{ padding: '2rem', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>Goods Receipts (GRN)</h1>
          <p style={{ fontSize: '0.875rem', color: '#64748b', marginTop: '0.25rem' }}>
            Create a GRN with basic details first, then add receipt items before marking it complete.
          </p>
        </div>
      </div>

      <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1.5rem' }}>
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
          onExportAll={onExportAll}
          onRowClick={() => {}}
          loading={loading}
          onRefresh={fetchData}
          hideAutoActionColumn
          hideFilterRow
          actionButton={<Button variant="primary" onClick={openCreateFlow}>+ Create GRN</Button>}
        />
      </div>
    </div>
  );
};
