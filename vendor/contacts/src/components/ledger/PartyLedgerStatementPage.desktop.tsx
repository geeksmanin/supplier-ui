import React, { useMemo } from 'react';
import { Button, DataTable, type Column } from '@geeksman/core-ui';
import { ArrowLeft, Plus } from 'lucide-react';
import {
  VOUCHER_TYPE_OPTIONS,
  balanceBadgePalette,
  formatINR,
  formatLedgerDate,
  type PartyStatementRow,
} from './partyLedger.types';
import type { PartyLedgerStatementViewProps } from './usePartyLedgerStatementPage';
import { partyLedgerStyles as s } from './partyLedger.styles';
import { StatementEntryRowActions } from './StatementEntryRowActions';

const STATEMENT_VOUCHER_FILTER = [
  { value: '', label: 'All Voucher Types' },
  { value: 'OPENING_BALANCE', label: 'Opening Balance' },
  ...VOUCHER_TYPE_OPTIONS.map((o) => ({ value: o.value, label: o.label })),
  { value: 'REVERSAL', label: 'Reversal' },
];

export const PartyLedgerStatementPageDesktop: React.FC<PartyLedgerStatementViewProps> = ({
  organisationId,
  loading,
  submitting,
  statement,
  fromDate,
  toDate,
  page,
  limit,
  filteredEntries,
  statementColumnFilters,
  setStatementColumnFilters,
  setDrawerVoucherId,
  setDrawerReference,
  setVoidTargetId,
  setVoidReason,
  updateParam,
  fetchStatement,
  onExportAll,
  goBackToList,
  openRecordEntry,
  openOpeningBalance,
}) => {
  const openingBadge = balanceBadgePalette(statement?.opening_balance_type);
  const closingBadge = balanceBadgePalette(statement?.closing_balance_type);

  const columns: Column<PartyStatementRow>[] = useMemo(
    () => [
      {
        key: 'transaction_date',
        label: 'Date',
        width: '180px',
        sortable: true,
        filterType: 'date' as const,
        filterRender: () => (
          <div style={{ display: 'flex', alignItems: 'center', gap: '3px', width: '100%', minWidth: '160px' }}>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => updateParam({ from_date: e.target.value, page: 1 })}
              title="From date"
              aria-label="From date"
              style={{
                width: '50%',
                padding: '3px 4px',
                fontSize: '0.7rem',
                border: '1px solid var(--color-border)',
                borderRadius: '5px',
                outline: 'none',
                backgroundColor: 'var(--color-surface)',
                color: 'var(--color-text)',
                boxSizing: 'border-box',
                minHeight: '26px',
              }}
            />
            <span style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>-</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => updateParam({ to_date: e.target.value, page: 1 })}
              title="To date"
              aria-label="To date"
              style={{
                width: '50%',
                padding: '3px 4px',
                fontSize: '0.7rem',
                border: '1px solid var(--color-border)',
                borderRadius: '5px',
                outline: 'none',
                backgroundColor: 'var(--color-surface)',
                color: 'var(--color-text)',
                boxSizing: 'border-box',
                minHeight: '26px',
              }}
            />
            {(fromDate || toDate) && (
              <button
                type="button"
                onClick={() => updateParam({ from_date: null, to_date: null, page: 1 })}
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: 'var(--color-text-muted)',
                  cursor: 'pointer',
                  fontSize: '0.75rem',
                  padding: '0 2px',
                }}
                title="Clear dates"
              >
                ✕
              </button>
            )}
          </div>
        ),
        render: (val: any) => formatLedgerDate(val),
      },
      {
        key: 'voucher_number',
        label: 'Voucher #',
        width: '150px',
        sortable: true,
        filterType: 'text' as const,
        filterPlaceholder: 'Search voucher #...',
        render: (val: string, row: PartyStatementRow) => (
          <button
            type="button"
            style={s.linkBtn}
            onClick={(e) => {
              e.stopPropagation();
              setDrawerReference(null);
              setDrawerVoucherId(row.voucher_id);
            }}
          >
            {val}
          </button>
        ),
      },
      {
        key: 'voucher_type',
        label: 'Type',
        width: '160px',
        filterType: 'select' as const,
        filterOptions: STATEMENT_VOUCHER_FILTER,
        render: (val: string) => <span style={s.scopePill}>{val}</span>,
      },
      {
        key: 'reference',
        label: 'Reference',
        width: '180px',
        filterType: 'text' as const,
        filterPlaceholder: 'Search reference...',
        render: (val: string, row: PartyStatementRow) =>
          val ? (
            <button
              type="button"
              style={s.linkBtn}
              onClick={(e) => {
                e.stopPropagation();
                setDrawerVoucherId(null);
                setDrawerReference(val);
              }}
            >
              {val}
            </button>
          ) : (
            '—'
          ),
      },
      {
        key: 'narration',
        label: 'Narration',
        width: '180px',
        filterType: 'text' as const,
        filterPlaceholder: 'Search narration...',
        render: (val: string) => val || '—',
      },
      {
        key: 'debit',
        label: 'Debit (Dr)',
        align: 'right',
        render: (val: number) => (val > 0 ? <span style={{ fontWeight: 500 }}>{formatINR(val)}</span> : '—'),
      },
      {
        key: 'credit',
        label: 'Credit (Cr)',
        align: 'right',
        render: (val: number) => (val > 0 ? <span style={{ fontWeight: 500 }}>{formatINR(val)}</span> : '—'),
      },
      {
        key: 'running_balance',
        label: 'Running Balance',
        align: 'right',
        render: (val: number, row: PartyStatementRow) => {
          const rb = balanceBadgePalette(row.balance_type);
          return (
            <div>
              <strong>{formatINR(val)}</strong>{' '}
              <span style={{ ...s.pill, backgroundColor: rb.bg, color: rb.color }}>{rb.label}</span>
            </div>
          );
        },
      },
      {
        key: 'actions',
        label: 'Actions',
        align: 'right',
        render: (_: any, row: PartyStatementRow) => (
          <StatementEntryRowActions
            row={row}
            submitting={submitting}
            onViewEntries={(voucherId) => {
              setDrawerReference(null);
              setDrawerVoucherId(voucherId);
            }}
            onVoidVoucher={(voucherId) => {
              setVoidReason('');
              setVoidTargetId(voucherId);
            }}
          />
        ),
      },
    ],
    [fromDate, toDate, updateParam, setDrawerReference, setDrawerVoucherId, setVoidReason, setVoidTargetId, submitting]
  );

  const hasLocalFilter = Boolean(
    (statementColumnFilters.voucher_number || '').trim() ||
    (statementColumnFilters.reference || '').trim() ||
    (statementColumnFilters.narration || '').trim()
  );
  const activeTotal = hasLocalFilter ? filteredEntries.length : (statement?.total ?? filteredEntries.length);

  return (
    <div style={s.page}>
      <div style={s.toolbar}>
        <div style={s.toolbarActions}>
          <Button variant="secondary" onClick={goBackToList}>
            <ArrowLeft size={14} /> Party Ledgers
          </Button>
          <strong>{statement?.organisation_name || organisationId}</strong>
          {statement?.organisation_code && <span style={s.kpiLabel}>({statement.organisation_code})</span>}
        </div>

        <div style={s.toolbarActions}>
          <Button variant="secondary" onClick={openOpeningBalance}>
            Set Opening Balance
          </Button>
          <Button variant="primary" onClick={openRecordEntry}>
            <Plus size={14} /> Record Entry
          </Button>
        </div>
      </div>

      <div style={s.kpiGrid}>
        <div style={s.kpiCard}>
          <div style={s.kpiLabel}>Opening B/F</div>
          <div style={s.kpiValue}>
            {formatINR(statement?.opening_balance_bf)}{' '}
            <span style={{ ...s.pill, backgroundColor: openingBadge.bg, color: openingBadge.color }}>
              {openingBadge.label}
            </span>
          </div>
        </div>
        <div style={s.kpiCard}>
          <div style={s.kpiLabel}>Period Debit</div>
          <div style={s.kpiValue}>{formatINR(statement?.period_debit)}</div>
        </div>
        <div style={s.kpiCard}>
          <div style={s.kpiLabel}>Period Credit</div>
          <div style={s.kpiValue}>{formatINR(statement?.period_credit)}</div>
        </div>
        <div style={s.kpiCard}>
          <div style={s.kpiLabel}>Closing Balance</div>
          <div style={s.kpiValue}>
            {formatINR(statement?.closing_balance)}{' '}
            <span style={{ ...s.pill, backgroundColor: closingBadge.bg, color: closingBadge.color }}>
              {closingBadge.label}
            </span>
          </div>
        </div>
      </div>

      <div style={s.tableCard}>
        <DataTable
          columns={columns}
          data={filteredEntries}
          hideSearch={true}
          columnFilters={statementColumnFilters}
          setColumnFilters={setStatementColumnFilters}
          pageSize={limit}
          setPageSize={(size: number) => updateParam({ limit: size, page: 1 })}
          currentPage={page}
          setCurrentPage={(p: number) => updateParam({ page: p })}
          totalItems={activeTotal}
          onExportAll={onExportAll}
          loading={loading}
          onRefresh={fetchStatement}
          onRowClick={(row: PartyStatementRow) => {
            setDrawerReference(null);
            setDrawerVoucherId(row.voucher_id);
          }}
        />
      </div>
    </div>
  );
};
