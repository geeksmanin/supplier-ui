import React, { useMemo } from 'react';
import { Button, DataTable, type Column, Input } from '@geeksman/core-ui';
import { Plus, Search } from 'lucide-react';
import {
  BALANCE_TYPE_OPTIONS,
  ORG_TYPE_FILTER_OPTIONS,
  balanceBadgePalette,
  formatINR,
  formatLedgerDate,
  type PartyBalanceResponse,
} from './partyLedger.types';
import type { PartyLedgerListViewProps } from './usePartyLedgerListPage';
import { partyLedgerStyles as s } from './partyLedger.styles';
import { PartyLedgerRowActions } from './PartyLedgerRowActions';

export const PartyLedgerListDesktop: React.FC<PartyLedgerListViewProps> = ({
  loading,
  items,
  total,
  page,
  limit,
  highlightedId,
  columnFilters,
  setColumnFilters,
  kpis,
  lookupRef,
  setLookupRef,
  setDrawerRef,
  updateParam,
  fetchLedgers,
  onExportAll,
  openStatement,
  openNewEntry,
  openOpeningBalance,
}) => {
  const columns: Column<PartyBalanceResponse>[] = useMemo(
    () => [
      {
        key: 'party',
        label: 'Party',
        sortable: true,
        filterType: 'text' as const,
        filterPlaceholder: 'Search party name or code...',
        render: (_: any, row: PartyBalanceResponse) => (
          <div
            id={`row-${row.organisation_id}`}
            className={highlightedId === row.organisation_id ? 'row-flash-highlight' : undefined}
          >
            <button
              type="button"
              style={s.linkBtn}
              onClick={() => openStatement(row.organisation_id)}
            >
              {row.organisation_name || row.organisation_id}
            </button>
            {row.organisation_code && <div style={s.kpiLabel}>{row.organisation_code}</div>}
          </div>
        ),
      },
      {
        key: 'organisation_type',
        label: 'Type',
        filterType: 'select' as const,
        filterOptions: ORG_TYPE_FILTER_OPTIONS,
        render: (val: string) => <span style={s.scopePill}>{val || 'PARTY'}</span>,
      },
      {
        key: 'total_debit',
        label: 'Total Debit (Dr)',
        align: 'right',
        render: (val: number) => <span style={{ fontWeight: 500 }}>{formatINR(val)}</span>,
      },
      {
        key: 'total_credit',
        label: 'Total Credit (Cr)',
        align: 'right',
        render: (val: number) => <span style={{ fontWeight: 500 }}>{formatINR(val)}</span>,
      },
      {
        key: 'net_balance',
        label: 'Net Balance',
        align: 'right',
        filterType: 'select' as const,
        filterOptions: BALANCE_TYPE_OPTIONS,
        render: (val: number, row: PartyBalanceResponse) => {
          const badge = balanceBadgePalette(row.balance_type);
          return (
            <div>
              <strong>{formatINR(val)}</strong>{' '}
              <span style={{ ...s.pill, backgroundColor: badge.bg, color: badge.color, marginLeft: 6 }}>
                {badge.label}
              </span>
            </div>
          );
        },
      },
      {
        key: 'last_transaction_date',
        label: 'Last Activity',
        sortable: true,
        render: (val: any) => formatLedgerDate(val),
      },
      {
        key: 'actions',
        label: 'Actions',
        align: 'right',
        render: (_: any, row: PartyBalanceResponse) => (
          <PartyLedgerRowActions
            row={row}
            onOpenStatement={openStatement}
            onOpenNewEntry={openNewEntry}
            onOpenOpeningBalance={openOpeningBalance}
          />
        ),
      },
    ],
    [highlightedId, openStatement, openNewEntry, openOpeningBalance]
  );

  return (
    <div style={s.page}>
      <div style={s.kpiGrid}>
        <div style={s.kpiCard}>
          <div style={s.kpiLabel}>Total Receivable (Dr)</div>
          <div style={s.kpiValue}>{formatINR(kpis.totalReceivable)}</div>
        </div>
        <div style={s.kpiCard}>
          <div style={s.kpiLabel}>Total Payable (Cr)</div>
          <div style={s.kpiValue}>{formatINR(kpis.totalPayable)}</div>
        </div>
        <div style={s.kpiCard}>
          <div style={s.kpiLabel}>Net Position</div>
          <div style={s.kpiValue}>
            {formatINR(kpis.netPosition)} {kpis.netPosition >= 0 ? 'Dr' : 'Cr'}
          </div>
        </div>
        <div style={s.kpiCard}>
          <div style={s.kpiLabel}>Parties Listed</div>
          <div style={s.kpiValue}>{kpis.count}</div>
        </div>
      </div>

      <div style={s.tableCard}>
        <DataTable
          columns={columns}
          data={items}
          hideSearch={true}
          columnFilters={columnFilters}
          setColumnFilters={setColumnFilters}
          pageSize={limit}
          setPageSize={(size: number) => updateParam({ limit: size, page: 1 })}
          currentPage={page}
          setCurrentPage={(p: number) => updateParam({ page: p })}
          totalItems={total}
          onExportAll={onExportAll}
          loading={loading}
          onRefresh={fetchLedgers}
          onRowClick={(row: PartyBalanceResponse) => openStatement(row.organisation_id)}
          filterDropdowns={
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '380px', maxWidth: '100%', marginRight: 'auto' }}>
              <Input
                value={lookupRef}
                onChange={(e: any) => setLookupRef(e.target.value)}
                placeholder="Search voucher reference to trace..."
                containerStyle={{ flex: 1, width: 'auto', marginBottom: 0 }}
                style={{ height: '36px', padding: '0.45rem 0.75rem', fontSize: '0.85rem' }}
                onKeyDown={(e: any) => {
                  if (e.key === 'Enter' && lookupRef.trim()) {
                    setDrawerRef(lookupRef.trim());
                  }
                }}
              />
              <Button
                variant="secondary"
                disabled={!lookupRef.trim()}
                onClick={() => setDrawerRef(lookupRef.trim())}
                style={{ height: '36px', whiteSpace: 'nowrap' }}
              >
                <Search size={14} /> Trace
              </Button>
            </div>
          }
          actionButton={
            <Button variant="primary" onClick={() => openNewEntry()} style={{ height: '36px' }}>
              <Plus size={15} /> Record Entry
            </Button>
          }
        />
      </div>
    </div>
  );
};
