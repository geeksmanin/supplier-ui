import React from 'react';
import { Button, Rewards3DIcon } from '@geeksman/core-ui';
import {
  Award,
  Flame,
  RefreshCw,
  Search,
  Download,
  Ban,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { rewardsStyles } from './OrganisationRewardsTab.styles';
import { ShimmerCardList } from '../common/ShimmerSkeleton';
import { OrganisationRewardsModals } from './OrganisationRewardsModals';
import type { UseOrganisationRewardsTabReturn } from './useOrganisationRewardsTab';

export const OrganisationRewardsTabDesktop: React.FC<{ state: UseOrganisationRewardsTabReturn }> = ({ state }) => {
  const { statement, loading, filteredEntries, currentPage, pageSize } = state;
  const totalPages = Math.ceil((statement?.total_count || 0) / pageSize);

  return (
    <div style={rewardsStyles.container}>
      <div style={rewardsStyles.headerCard}>
        <div style={rewardsStyles.balanceGroup}>
          <div style={rewardsStyles.iconBox}>
            <Rewards3DIcon width="100%" height="100%" />
          </div>
          <div>
            <div style={rewardsStyles.balanceLabel}>Available Reward Points</div>
            <div style={rewardsStyles.balanceVal}>
              {(statement?.closing_balance || 0).toLocaleString()} <span style={rewardsStyles.ptsText}>pts</span>
            </div>
          </div>
        </div>

        <div style={rewardsStyles.metricCol}>
          <span style={rewardsStyles.metricLabelMuted}>Opening Balance</span>
          <span style={rewardsStyles.metricValDark}>{(statement?.opening_balance || 0).toLocaleString()} pts</span>
        </div>

        <div style={rewardsStyles.metricCol}>
          <span style={rewardsStyles.metricLabelGreen}>Points In (+)</span>
          <span style={rewardsStyles.metricValGreen}>+{((statement?.period_earned ?? statement?.total_earned) || 0).toLocaleString()} pts</span>
        </div>

        <div style={rewardsStyles.metricCol}>
          <span style={rewardsStyles.metricLabelRed}>Points Out (−)</span>
          <span style={rewardsStyles.metricValRed}>-{((statement?.period_spent ?? statement?.total_spent) || 0).toLocaleString()} pts</span>
        </div>

        <div style={rewardsStyles.actionGroup}>
          <Button
            type="button"
            variant="secondary"
            onClick={state.openDeductModal}
            disabled={(statement?.closing_balance || 0) <= 0}
            style={rewardsStyles.redeemBtn}
          >
            <Flame size={15} style={rewardsStyles.btnIcon} />
            Redeem Points
          </Button>
          <Button type="button" variant="primary" onClick={state.openAssignModal}>
            <Award size={15} style={rewardsStyles.btnIcon} />
            + Assign Points
          </Button>
        </div>
      </div>

      <div style={rewardsStyles.toolbar}>
        <div style={rewardsStyles.searchGroup}>
          <div style={rewardsStyles.relativeWidth100}>
            <Search size={15} color="#94a3b8" style={rewardsStyles.searchIcon} />
            <input
              type="text"
              placeholder="Search by voucher or narration..."
              value={state.searchQuery}
              onChange={(e) => state.setSearchQuery(e.target.value)}
              style={rewardsStyles.searchInput}
            />
          </div>
        </div>

        <div style={rewardsStyles.filterControls}>
          <span style={rewardsStyles.filterLabel}>Date Range:</span>
          <input type="date" value={state.dateFrom} onChange={(e) => state.setDateFrom(e.target.value)} style={rewardsStyles.dateInput} />
          <span style={rewardsStyles.toText}>to</span>
          <input type="date" value={state.dateTo} onChange={(e) => state.setDateTo(e.target.value)} style={rewardsStyles.dateInput} />
          <button type="button" onClick={state.handleExportCSV} title="Export CSV" style={rewardsStyles.toolbar}>
            <Download size={14} color="#059669" />
            <span style={rewardsStyles.btnFont}>Export CSV</span>
          </button>
          <button type="button" onClick={() => state.fetchStatement(currentPage)} title="Refresh" style={rewardsStyles.pageBtn}>
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      <div style={rewardsStyles.tableContainer}>
        <table style={rewardsStyles.table}>
          <thead>
            <tr style={rewardsStyles.thRow}>
              <th style={rewardsStyles.th}>Date</th>
              <th style={rewardsStyles.th}>Voucher</th>
              <th style={rewardsStyles.th}>Activity</th>
              <th style={rewardsStyles.thGreenRight}>Points Earned</th>
              <th style={rewardsStyles.thRedRight}>Points Redeemed</th>
              <th style={rewardsStyles.thDarkRight}>Running Balance</th>
              <th style={rewardsStyles.th}>Narration</th>
              <th style={rewardsStyles.th}>Reference</th>
              <th style={rewardsStyles.thCenter}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={9} style={rewardsStyles.tableCenterCell}>
                  <ShimmerCardList count={4} height={36} />
                </td>
              </tr>
            ) : filteredEntries.length === 0 ? (
              <tr>
                <td colSpan={9} style={rewardsStyles.tableCenterCell}>
                  <div style={rewardsStyles.emptyCol}>
                    <div style={rewardsStyles.emptyIconBox}>
                      <Rewards3DIcon width="100%" height="100%" />
                    </div>
                    <div style={rewardsStyles.emptyTitle}>No reward transactions found for this organisation.</div>
                    <Button type="button" variant="primary" onClick={state.openAssignModal} style={rewardsStyles.emptyActionBtn}>
                      <Award size={15} style={rewardsStyles.btnIcon} />
                      + Assign First Reward Points
                    </Button>
                  </div>
                </td>
              </tr>
            ) : (
              filteredEntries.map((e) => {
                const isVoided = e.status === 'VOIDED';
                const isReversal = e.is_reversal || (e.voucher_number && e.voucher_number.startsWith('REV-'));
                const badgeStyle = isReversal
                  ? { ...rewardsStyles.badgeEarned, backgroundColor: '#f5f3ff', color: '#7c3aed', border: '1px solid #ddd6fe' }
                  : isVoided
                    ? rewardsStyles.badgeVoided
                    : e.entry_type === 'CREDIT'
                      ? rewardsStyles.badgeEarned
                      : rewardsStyles.badgeRedeemed;
                const badgeLabel = isReversal ? 'REVERSAL' : isVoided ? 'VOIDED' : e.entry_type === 'CREDIT' ? 'EARNED' : 'REDEEMED';

                return (
                  <tr
                    key={e.id}
                    style={{
                      ...rewardsStyles.rowBase,
                      backgroundColor: isVoided ? '#f8fafc' : isReversal ? '#faf5ff' : undefined,
                      opacity: isVoided ? 0.7 : 1,
                    }}
                  >
                    <td style={rewardsStyles.tdMutedNowrap}>{new Date(e.transaction_date).toLocaleDateString()}</td>
                    <td style={rewardsStyles.tdDarkBold}>
                      <span style={{ textDecoration: isVoided ? 'line-through' : 'none' }}>{e.voucher_number}</span>
                    </td>
                    <td style={rewardsStyles.td}><span style={badgeStyle}>{badgeLabel}</span></td>
                    <td style={{ ...rewardsStyles.tdRightEarned, color: isReversal ? '#7c3aed' : '#059669', textDecoration: isVoided ? 'line-through' : 'none' }}>
                      {e.entry_type === 'CREDIT'
                        ? isReversal
                          ? `+${((e.credit_points ?? e.points) || 0).toLocaleString()} (Restored)`
                          : `+${((e.credit_points ?? e.points) || 0).toLocaleString()}`
                        : '—'}
                    </td>
                    <td style={{ ...rewardsStyles.tdRightRedeemed, color: isReversal ? '#7c3aed' : '#e11d48', textDecoration: isVoided ? 'line-through' : 'none' }}>
                      {e.entry_type === 'DEBIT'
                        ? isReversal
                          ? `-${((e.debit_points ?? e.points) || 0).toLocaleString()} (Reversed)`
                          : `-${((e.debit_points ?? e.points) || 0).toLocaleString()}`
                        : '—'}
                    </td>
                    <td style={rewardsStyles.tdRightBalance}>{e.running_balance.toLocaleString()} pts</td>
                    <td style={{ ...rewardsStyles.td, color: isVoided ? '#94a3b8' : '#334155' }}>{e.narration || '—'}</td>
                    <td style={rewardsStyles.tdMutedSmall}>{e.reference || '—'}</td>
                    <td style={rewardsStyles.tdAction}>
                      {isVoided ? (
                        <span style={rewardsStyles.voidedBadge}>Voided</span>
                      ) : isReversal ? (
                        <span style={rewardsStyles.dashMuted}>—</span>
                      ) : e.voucher_id ? (
                        <button type="button" onClick={() => state.openVoidModal(e)} title="Void this voucher" style={rewardsStyles.voidBtn}>
                          <Ban size={11} />
                          Void
                        </button>
                      ) : '—'}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div style={rewardsStyles.paginationBar}>
          <div>
            Showing {(currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, statement?.total_count || 0)} of {statement?.total_count || 0} transactions
          </div>
          <div style={rewardsStyles.filterControls}>
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => {
                const prev = Math.max(1, currentPage - 1);
                state.setCurrentPage(prev);
                state.fetchStatement(prev);
              }}
              style={rewardsStyles.pageBtn}
            >
              <ChevronLeft size={14} />
              Previous
            </button>
            <span style={rewardsStyles.pageInfoBold}>Page {currentPage} of {totalPages}</span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => {
                const next = Math.min(totalPages, currentPage + 1);
                state.setCurrentPage(next);
                state.fetchStatement(next);
              }}
              style={rewardsStyles.pageBtn}
            >
              Next
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}

      <OrganisationRewardsModals state={state} />
    </div>
  );
};
