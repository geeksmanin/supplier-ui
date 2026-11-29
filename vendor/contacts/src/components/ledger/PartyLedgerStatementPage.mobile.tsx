import React from 'react';
import {
  Button,
  Input,
  MobileBottomBanner,
  MobileFAB,
  Select,
} from '@geeksman/core-ui';
import { ArrowLeft, Filter, Plus, Ban, Layers } from 'lucide-react';
import {
  VOUCHER_TYPE_OPTIONS,
  balanceBadgePalette,
  formatINR,
  formatLedgerDate,
} from './partyLedger.types';
import type { PartyLedgerStatementViewProps } from './usePartyLedgerStatementPage';
import { partyLedgerStyles as s } from './partyLedger.styles';
import { LedgerSkeletonCards } from './LedgerSkeletonCards';

const STATEMENT_VOUCHER_FILTER = [
  { value: '', label: 'All Voucher Types' },
  { value: 'OPENING_BALANCE', label: 'Opening Balance' },
  ...VOUCHER_TYPE_OPTIONS.map((o) => ({ value: o.value, label: o.label })),
  { value: 'REVERSAL', label: 'Reversal' },
];

export const PartyLedgerStatementPageMobile: React.FC<PartyLedgerStatementViewProps> = ({
  organisationId,
  loading,
  submitting,
  statement,
  fromDate,
  toDate,
  voucherType,
  selectedBranch,
  availableBranches,
  filterDrawerOpen,
  setFilterDrawerOpen,
  setDrawerVoucherId,
  setDrawerReference,
  setVoidTargetId,
  setVoidReason,
  updateParam,
  goBackToList,
  openRecordEntry,
  openOpeningBalance,
}) => {
  const closingBadge = balanceBadgePalette(statement?.closing_balance_type);

  return (
    <div style={s.mobilePage}>
      <div style={s.toolbar}>
        <Button variant="secondary" onClick={goBackToList}>
          <ArrowLeft size={14} /> Back
        </Button>
        <strong>{statement?.organisation_name || organisationId}</strong>
        <Button variant="secondary" onClick={() => setFilterDrawerOpen(true)}>
          <Filter size={14} /> Filter
        </Button>
      </div>

      <div style={s.kpiGrid}>
        <div style={s.kpiCard}>
          <div style={s.kpiLabel}>Closing Balance</div>
          <div style={s.kpiValue}>
            {formatINR(statement?.closing_balance)}{' '}
            <span style={{ ...s.pill, backgroundColor: closingBadge.bg, color: closingBadge.color }}>
              {closingBadge.label}
            </span>
          </div>
        </div>
        <div style={s.kpiCard}>
          <div style={s.kpiLabel}>Opening B/F · Dr / Cr</div>
          <div style={s.fieldLabel}>
            B/F {formatINR(statement?.opening_balance_bf)} · Dr {formatINR(statement?.period_debit)} · Cr{' '}
            {formatINR(statement?.period_credit)}
          </div>
        </div>
      </div>

      {loading && !statement ? (
        <LedgerSkeletonCards rows={6} />
      ) : (
        <div>
          {(statement?.entries || []).map((row, idx) => (
            <div
              key={row.id}
              style={{
                ...s.mobileRow,
                backgroundColor: idx % 2 === 0 ? 'var(--color-surface, #ffffff)' : 'var(--color-surface-subtle, #f8fafc)',
              }}
            >
              <span style={s.serialBadge}>{idx + 1}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={s.sectionTitle}>
                  {row.voucher_number} · {row.voucher_type}
                </div>
                <div style={s.kpiLabel}>
                  {formatLedgerDate(row.transaction_date)}
                  {row.branch_code ? ` · [${row.branch_code}]` : ''}
                  {row.reference ? ` · ${row.reference}` : ''}
                </div>
                <div style={s.toolbarActions}>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setDrawerReference(null);
                      setDrawerVoucherId(row.voucher_id);
                    }}
                  >
                    <Layers size={12} /> Entries
                  </Button>
                  {row.voucher_type !== 'REVERSAL' && (
                    <Button
                      variant="danger"
                      disabled={submitting}
                      onClick={() => {
                        setVoidReason('');
                        setVoidTargetId(row.voucher_id);
                      }}
                    >
                      <Ban size={12} /> Void
                    </Button>
                  )}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <strong>{row.debit > 0 ? `+${formatINR(row.debit)}` : `-${formatINR(row.credit)}`}</strong>
                <div style={s.kpiLabel}>Bal: {formatINR(row.running_balance)}</div>
              </div>
            </div>
          ))}
          {(!statement?.entries || statement.entries.length === 0) && (
            <div style={s.emptyBox}>No ledger entries in this period.</div>
          )}
        </div>
      )}

      <MobileFAB onClick={openRecordEntry} icon={<Plus size={22} />} title="Record Entry" />

      <MobileBottomBanner
        isOpen={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
        title="Statement Filters"
      >
        <div style={s.drawerBody}>
          <div style={s.fieldGroup}>
            <label style={s.fieldLabel}>Operating Branch</label>
            <Select
              value={selectedBranch}
              onChange={(val: any) => {
                const nextBranch = val || 'ALL';
                updateParam({ branch_code: nextBranch === 'ALL' ? '' : nextBranch, page: 1 });
              }}
              options={[
                { label: '🌐 All Branches (Consolidated)', value: 'ALL' },
                ...(availableBranches || []).map((b) => ({
                  label: `[${b.code}] ${b.name || b.code}`,
                  value: b.code,
                })),
              ]}
            />
          </div>
          <div style={s.fieldGroup}>
            <label style={s.fieldLabel}>From Date</label>
            <Input
              type="date"
              value={fromDate}
              onChange={(e: any) => updateParam({ from_date: e.target.value, page: 1 })}
            />
          </div>
          <div style={s.fieldGroup}>
            <label style={s.fieldLabel}>To Date</label>
            <Input
              type="date"
              value={toDate}
              onChange={(e: any) => updateParam({ to_date: e.target.value, page: 1 })}
            />
          </div>
          <div style={s.fieldGroup}>
            <label style={s.fieldLabel}>Voucher Type</label>
            <Select
              value={voucherType}
              onChange={(val: any) => updateParam({ voucher_type: val || '', page: 1 })}
              options={STATEMENT_VOUCHER_FILTER}
            />
          </div>
          <Button
            variant="secondary"
            onClick={() => {
              setFilterDrawerOpen(false);
              openOpeningBalance();
            }}
          >
            Set Opening Balance
          </Button>
        </div>
      </MobileBottomBanner>
    </div>
  );
};
