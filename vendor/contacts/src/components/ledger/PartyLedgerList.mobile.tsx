import React from 'react';
import {
  Button,
  Input,
  MobileBottomBanner,
  MobileFAB,
  MobileSearchBar,
  Select,
} from '@geeksman/core-ui';
import { Plus, FileText, Layers, Search } from 'lucide-react';
import {
  BALANCE_TYPE_OPTIONS,
  ORG_TYPE_FILTER_OPTIONS,
  balanceBadgePalette,
  formatINR,
  formatLedgerDate,
} from './partyLedger.types';
import type { PartyLedgerListViewProps } from './usePartyLedgerListPage';
import { partyLedgerStyles as s } from './partyLedger.styles';
import { LedgerSkeletonCards } from './LedgerSkeletonCards';

export const PartyLedgerListMobile: React.FC<PartyLedgerListViewProps> = ({
  loading,
  items,
  total,
  page,
  totalPages,
  search,
  organisationType,
  balanceType,
  selectedBranch,
  availableBranches,
  lookupRef,
  setLookupRef,
  setDrawerRef,
  filterDrawerOpen,
  setFilterDrawerOpen,
  selectedMobileParty,
  setSelectedMobileParty,
  activeFilterCount,
  updateParam,
  handleSearchChange,
  openStatement,
  openNewEntry,
  openOpeningBalance,
}) => {
  return (
    <div style={s.mobilePage}>
      <MobileSearchBar
        value={search}
        onChange={handleSearchChange}
        onClear={() => updateParam({ search: null, page: 1 })}
        placeholder="Search party ledgers..."
        onFilterClick={() => setFilterDrawerOpen(true)}
        activeFilterCount={activeFilterCount}
      />

      {loading && items.length === 0 ? (
        <LedgerSkeletonCards rows={6} />
      ) : (
        <div>
          {items.map((row, idx) => {
            const badge = balanceBadgePalette(row.balance_type);
            return (
              <div
                key={row.organisation_id}
                id={`row-${row.organisation_id}`}
                style={{
                  ...s.mobileRow,
                  backgroundColor: idx % 2 === 0 ? 'var(--color-surface, #ffffff)' : 'var(--color-surface-subtle, #f8fafc)',
                }}
                onClick={() => setSelectedMobileParty(row)}
              >
                <span style={s.serialBadge}>{idx + 1}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={s.sectionTitle}>{row.organisation_name || row.organisation_id}</div>
                  <div style={s.kpiLabel}>
                    {row.organisation_type || 'PARTY'} · {formatLedgerDate(row.last_transaction_date)}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <strong>{formatINR(row.net_balance)}</strong>
                  <div>
                    <span style={{ ...s.pill, backgroundColor: badge.bg, color: badge.color }}>
                      {badge.label}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
          {items.length === 0 && (
            <div style={s.emptyBox}>No party ledger records found.</div>
          )}
        </div>
      )}

      {items.length > 0 && (
        <div style={s.paginationBar}>
          <span>
            Showing {items.length} of {total}
          </span>
          {page < totalPages && (
            <Button variant="secondary" onClick={() => updateParam({ page: page + 1 })}>
              Next Page ({total - items.length} remaining)
            </Button>
          )}
        </div>
      )}

      <div style={{ padding: '8px 12px', display: 'flex', justifyContent: 'flex-end', borderBottom: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)' }}>
        <Button variant="primary" onClick={() => openNewEntry()}>
          + Record Entry
        </Button>
      </div>

      <MobileBottomBanner
        isOpen={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
        title="Filter Party Ledgers"
      >
        <div style={s.drawerBody}>
          <div style={s.fieldGroup}>
            <label style={s.fieldLabel}>Operating Branch</label>
            <Select
              value={selectedBranch}
              onChange={(val: any) => updateParam({ branch_code: val || 'ALL', page: 1 })}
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
            <label style={s.fieldLabel}>Party Type</label>
            <Select
              value={organisationType}
              onChange={(val: any) => updateParam({ organisation_type: val || '', page: 1 })}
              options={ORG_TYPE_FILTER_OPTIONS}
            />
          </div>
          <div style={s.fieldGroup}>
            <label style={s.fieldLabel}>Balance Position</label>
            <Select
              value={balanceType}
              onChange={(val: any) => updateParam({ balance_type: val || '', page: 1 })}
              options={BALANCE_TYPE_OPTIONS}
            />
          </div>
          <div style={s.fieldGroup}>
            <label style={s.fieldLabel}>Lookup Voucher Reference</label>
            <Input
              value={lookupRef}
              onChange={(e: any) => setLookupRef(e.target.value)}
              placeholder="e.g., INV-2026-001"
            />
            <Button
              variant="secondary"
              disabled={!lookupRef.trim()}
              onClick={() => {
                setFilterDrawerOpen(false);
                setDrawerRef(lookupRef.trim());
              }}
            >
              <Search size={14} /> Trace Voucher Reference
            </Button>
          </div>
        </div>
      </MobileBottomBanner>

      <MobileBottomBanner
        isOpen={selectedMobileParty !== null}
        onClose={() => setSelectedMobileParty(null)}
        title={selectedMobileParty?.organisation_name || 'Party Ledger'}
      >
        {selectedMobileParty && (
          <div style={s.drawerBody}>
            <div style={s.kpiGrid}>
              <div style={s.kpiCard}>
                <div style={s.kpiLabel}>Total Debit</div>
                <div style={s.kpiValue}>{formatINR(selectedMobileParty.total_debit)}</div>
              </div>
              <div style={s.kpiCard}>
                <div style={s.kpiLabel}>Total Credit</div>
                <div style={s.kpiValue}>{formatINR(selectedMobileParty.total_credit)}</div>
              </div>
            </div>
            <Button
              variant="primary"
              onClick={() => {
                const id = selectedMobileParty.organisation_id;
                setSelectedMobileParty(null);
                openStatement(id);
              }}
            >
              <FileText size={15} /> View Statement
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                const id = selectedMobileParty.organisation_id;
                setSelectedMobileParty(null);
                openNewEntry(id);
              }}
            >
              <Layers size={15} /> Record Entry
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                const id = selectedMobileParty.organisation_id;
                setSelectedMobileParty(null);
                openOpeningBalance(id);
              }}
            >
              Set Opening Balance
            </Button>
          </div>
        )}
      </MobileBottomBanner>
    </div>
  );
};
