import React from 'react';
import { DataTable, SelectOption } from '@geeksman/core-ui';
import type { TransactionLedgerLine } from './LedgerList.types';
import { formatLedgerSourceDisplayId, formatLedgerSourceLabel } from './LedgerList.types';
import { CompactLocationFilter } from './LedgerLocationFilter';

interface LedgerListDesktopProps {
  data: TransactionLedgerLine[];
  total: number;
  loading: boolean;
  canFetch: boolean;
  variantId: string;
  selectedVariantOptions: SelectOption[];
  locationId: string;
  batchCode?: string;
  totalStock?: number | null;
  includeSubtree: boolean;
  setIncludeSubtree: (val: boolean) => void;
  startDate: string;
  setStartDate: (val: string) => void;
  endDate: string;
  setEndDate: (val: string) => void;
  currentPage: number;
  setCurrentPage: (val: number) => void;
  pageSize: number;
  setPageSize: (val: number) => void;
  locations: SelectOption[];
  users: SelectOption[];
  fetchData: () => void;
  onExportAll?: () => Promise<TransactionLedgerLine[]>;
  columnFilters: Record<string, string>;
  setColumnFilters: (filters: Record<string, string>) => void;
}

export const LedgerListDesktop: React.FC<LedgerListDesktopProps> = ({
  data,
  total,
  loading,
  canFetch,
  variantId,
  selectedVariantOptions,
  locationId,
  batchCode = '',
  totalStock,
  includeSubtree,
  setIncludeSubtree,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  currentPage,
  setCurrentPage,
  pageSize,
  setPageSize,
  locations,
  users,
  fetchData,
  onExportAll,
  columnFilters,
  setColumnFilters,
}) => {
  const resolveLocLabel = (val: string | null | undefined) => {
    if (!val) return '-';
    const found = locations.find((l) => l.value === val);
    return found ? found.label : val;
  };

  const resolveLocationDisplay = (
    locationId: string | null | undefined,
    row: TransactionLedgerLine,
    metaKey: 'location_name' | 'prev_location_name'
  ) => {
    const meta = row.metadata || row.Metadata || {};
    const metaName = meta[metaKey] as string | undefined;
    if (metaName && metaName.trim()) return metaName;
    return resolveLocLabel(locationId);
  };

  const resolveApprovedBy = (row: TransactionLedgerLine) => {
    const meta = row.metadata || row.Metadata || {};
    const approvedBy = meta.approved_by as string | undefined;
    if (approvedBy && approvedBy.trim()) return approvedBy;
    return row.created_by || '-';
  };

  const columns = [
    {
      key: 'variant_id',
      label: 'Variant / SKU',
      filterType: 'text' as const,
      render: (_: string, row: TransactionLedgerLine) => {
        const meta = row.metadata || row.Metadata || {};
        const sku = (meta.sku_code as string) || '';
        const name = row.variant_name || row.variant_id;
        return sku ? `${name} (${sku})` : name;
      },
    },
    {
      key: 'created_at',
      label: 'Time',
      width: '280px',
      sortable: true,
      filterRender: () => {
        const compactInputStyle: React.CSSProperties = {
          padding: '6px 8px',
          borderRadius: '6px',
          border: '1px solid #d1d5db',
          fontSize: '0.75rem',
          color: '#374151',
          width: '110px',
          height: '28px',
          boxSizing: 'border-box',
          backgroundColor: '#ffffff',
          outline: 'none'
        };
        return (
          <div style={{ display: 'flex', gap: '4px', alignItems: 'center', width: '100%', minHeight: '28px' }}>
            <input
              type="date"
              style={compactInputStyle}
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              placeholder="Start Date"
            />
            <span style={{ fontSize: '0.75rem', color: '#64748b', lineHeight: 1 }}>–</span>
            <input
              type="date"
              style={compactInputStyle}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              placeholder="End Date"
            />
          </div>
        );
      },
      render: (val: string) => (val ? new Date(val).toLocaleString() : '-'),
    },
    {
      key: 'transaction_type',
      label: 'Type',
      filterType: 'select' as const,
      filterOptions: [
        { label: 'IN (Receipts)', value: 'add' },
        { label: 'OUT (Deductions)', value: 'subtract' }
      ],
      render: (val: string) => {
        const lower = String(val || '').toLowerCase();
        if (lower === 'add') {
          return (
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '0.15rem 0.5rem',
              borderRadius: '6px',
              fontSize: '0.725rem',
              fontWeight: 800,
              backgroundColor: '#dcfce7',
              color: '#15803d',
              border: '1px solid #bbf7d0'
            }}>
              IN
            </span>
          );
        }
        if (lower === 'subtract') {
          return (
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '0.15rem 0.5rem',
              borderRadius: '6px',
              fontSize: '0.725rem',
              fontWeight: 800,
              backgroundColor: '#fee2e2',
              color: '#b91c1c',
              border: '1px solid #fecaca'
            }}>
              OUT
            </span>
          );
        }
        return val || '-';
      }
    },
    {
      key: 'prev_location_id',
      label: 'Previous Location',
      render: (val: string | null, row: TransactionLedgerLine) =>
        resolveLocationDisplay(val, row, 'prev_location_name'),
    },
    {
      key: 'prev_qty',
      label: 'Previous Qty',
      align: 'right' as const,
    },
    {
      key: 'current_location_id',
      label: 'Current Location',
      filterRender: (columnFilters: Record<string, string>, setColumnFilters: (filters: Record<string, string>) => void) => (
        <CompactLocationFilter
          locations={locations}
          locationId={locationId}
          includeSubtree={includeSubtree}
          setIncludeSubtree={setIncludeSubtree}
          columnFilters={columnFilters}
          setColumnFilters={setColumnFilters}
        />
      ),
      render: (val: string | null, row: TransactionLedgerLine) =>
        resolveLocationDisplay(val, row, 'location_name'),
    },
    {
      key: 'after_qty',
      label: 'After Qty',
      align: 'right' as const,
    },
    {
      key: 'source',
      label: 'Source',
      filterType: 'select' as const,
      filterOptions: [
        { label: 'GRN', value: 'grn' },
        { label: 'Inventory Order', value: 'inventory_order' }
      ],
      render: (val: string) => formatLedgerSourceLabel(val),
    },
    {
      key: 'source_id',
      label: 'Source ID',
      filterType: 'text' as const,
      render: (_: string, row: TransactionLedgerLine) => formatLedgerSourceDisplayId(row),
    },
    {
      key: 'created_by',
      label: 'Created By',
      filterType: 'select' as const,
      filterOptions: users,
      render: (val: string | null) => val || '-',
    },
    {
      key: 'approved_by',
      label: 'Approved By',
      render: (_: unknown, row: TransactionLedgerLine) => resolveApprovedBy(row),
    },
    {
      key: 'qc_status',
      label: 'QC',
      filterType: 'select' as const,
      filterOptions: [
        { label: 'Pass', value: 'pass' },
        { label: 'Fail', value: 'fail' }
      ],
    },
  ];

  return (
    <div style={{ padding: '2rem', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>Inventory Ledger</h1>
        <p style={{ fontSize: '0.875rem', color: '#64748b', marginTop: '0.25rem' }}>
          Transaction history for GRN receipts and inventory order deductions.
        </p>
      </div>

      {/* Batch Code Filter */}
      <div style={{ marginBottom: '1rem', display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <label style={{ fontSize: '0.75rem', fontWeight: 600, color: '#475569' }}>Batch Code</label>
          <input
            type="text"
            value={batchCode}
            onChange={(e) => setColumnFilters({ ...columnFilters, batch_code: e.target.value })}
            placeholder="Filter by batch..."
            style={{
              padding: '0.45rem 0.75rem',
              border: '1px solid #d1d5db',
              borderRadius: '8px',
              fontSize: '0.875rem',
              outline: 'none',
              width: '200px',
              backgroundColor: batchCode ? '#f0fdf4' : '#ffffff'
            }}
          />
        </div>
      </div>

      {/* Total Stock Summary Card */}
      {variantId && totalStock !== null && totalStock !== undefined && (
        <div style={{
          marginBottom: '1.25rem',
          background: 'linear-gradient(135deg, #1e40af 0%, #7c3aed 100%)',
          borderRadius: '12px',
          padding: '1rem 1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1.5rem',
          color: '#ffffff',
          boxShadow: '0 4px 12px rgba(30, 64, 175, 0.25)'
        }}>
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 600, opacity: 0.85, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Total Stock (All Locations)</div>
            <div style={{ fontSize: '2rem', fontWeight: 800, lineHeight: 1.2 }}>{totalStock.toLocaleString('en-IN')}</div>
            {batchCode && <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>Batch: {batchCode}</div>}
          </div>
        </div>
      )}

      <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1.5rem' }}>
        <DataTable
          columns={columns}
          data={data}
          pageSize={pageSize}
          setPageSize={setPageSize}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          totalItems={total}
          onExportAll={onExportAll}
          onRowClick={() => {}}
          loading={loading}
          onRefresh={fetchData}
          searchVal=""
          setSearchVal={() => {}}
          columnFilters={columnFilters}
          setColumnFilters={setColumnFilters}
        />
      </div>
    </div>
  );
};
