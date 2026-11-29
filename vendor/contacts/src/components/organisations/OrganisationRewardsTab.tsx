import React, { useState, useEffect } from 'react';
import { Button, useToast, Rewards3DIcon } from '@geeksman/core-ui';
import { useRewardsLedger } from '../../hooks/useRewardsLedger';
import {
  Award,
  Flame,
  RefreshCw,
  Search,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Download,
  Ban,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { rewardsStyles } from './OrganisationRewardsTab.styles';

export interface OrganisationRewardsTabProps {
  organisationId: string;
  organisationName: string;
  onBalanceUpdated?: (balance?: number) => void;
}

interface PartyRewardEntry {
  id: number;
  voucher_id: number;
  voucher_number: string;
  transaction_date: string;
  account_code?: string;
  entry_type: 'DEBIT' | 'CREDIT';
  points?: number;
  credit_points?: number;
  debit_points?: number;
  running_balance: number;
  narration: string;
  reference: string;
  status?: 'POSTED' | 'VOIDED';
  is_reversal?: boolean;
  voucher_type?: string;
}

interface PartyRewardStatement {
  organisation_id: string;
  opening_balance: number;
  entries: PartyRewardEntry[];
  total_earned?: number;
  period_earned?: number;
  total_spent?: number;
  period_spent?: number;
  closing_balance: number;
  total_count: number;
}

export const OrganisationRewardsTab: React.FC<OrganisationRewardsTabProps> = ({
  organisationId,
  organisationName,
  onBalanceUpdated,
}) => {
  const { showToast } = useToast();
  const { fetchRewardsStatement, assignRewards, deductRewards, voidRewardsVoucher } = useRewardsLedger();

  const [statement, setStatement] = useState<PartyRewardStatement | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 25;

  // Modals
  const [assignModalOpen, setAssignModalOpen] = useState<boolean>(false);
  const [deductModalOpen, setDeductModalOpen] = useState<boolean>(false);
  const [voidModalOpen, setVoidModalOpen] = useState<boolean>(false);
  const [selectedEntryToVoid, setSelectedEntryToVoid] = useState<PartyRewardEntry | null>(null);
  const [voidReason, setVoidReason] = useState<string>('');
  const [voidSubmitting, setVoidSubmitting] = useState<boolean>(false);

  // Form states for modals
  const [assignPoints, setAssignPoints] = useState<string>('');
  const [assignNarration, setAssignNarration] = useState<string>('');
  const [assignReference, setAssignReference] = useState<string>('');
  const [assignSubmitting, setAssignSubmitting] = useState<boolean>(false);

  const [deductPoints, setDeductPoints] = useState<string>('');
  const [deductNarration, setDeductNarration] = useState<string>('');
  const [deductReference, setDeductReference] = useState<string>('');
  const [deductSubmitting, setDeductSubmitting] = useState<boolean>(false);

  const fetchStatement = async (pageToFetch: number = currentPage) => {
    setLoading(true);
    try {
      const params: any = {
        organisation_id: organisationId,
        page: pageToFetch,
        limit: pageSize,
      };
      if (dateFrom) {
        params.from_date = dateFrom;
        params.date_from = dateFrom;
      }
      if (dateTo) {
        params.to_date = dateTo;
        params.date_to = dateTo;
      }

      const d = await fetchRewardsStatement(params);
      if (d) {
        setStatement(d);
        if (typeof d.closing_balance === 'number' && onBalanceUpdated) {
          onBalanceUpdated(d.closing_balance);
        }
      }
    } catch (err) {
      console.error('Failed to load party reward statement:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (organisationId) {
      setCurrentPage(1);
      fetchStatement(1);
    }
  }, [organisationId, dateFrom, dateTo]);

  const handleExportCSV = () => {
    if (!statement?.entries || statement.entries.length === 0) {
      showToast('No entries to export', 'info');
      return;
    }
    const headers = ['Date', 'Voucher Number', 'Activity', 'Points Earned', 'Points Redeemed', 'Running Balance', 'Narration', 'Reference'];
    const rows = (statement.entries || []).map((e) => [
      new Date(e.transaction_date).toLocaleDateString(),
      `"${(e.voucher_number || '').replace(/"/g, '""')}"`,
      e.entry_type === 'CREDIT' ? 'EARNED' : 'REDEEMED',
      e.entry_type === 'CREDIT' ? ((e.credit_points ?? e.points) || 0) : '',
      e.entry_type === 'DEBIT' ? ((e.debit_points ?? e.points) || 0) : '',
      e.running_balance,
      `"${(e.narration || '').replace(/"/g, '""')}"`,
      `"${(e.reference || '').replace(/"/g, '""')}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Reward_Passbook_${organisationName.replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Reward passbook CSV exported successfully', 'success');
  };

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const pts = parseFloat(assignPoints);
    if (isNaN(pts) || pts <= 0) {
      showToast('Please enter a valid positive number of points', 'error');
      return;
    }

    setAssignSubmitting(true);
    try {
      await assignRewards({
        organisation_id: organisationId,
        points: pts,
        reference: assignReference.trim() || undefined,
        narration: assignNarration.trim() || undefined,
      });
      setAssignModalOpen(false);
      setAssignPoints('');
      setAssignNarration('');
      await fetchStatement(1);
      setCurrentPage(1);
      if (onBalanceUpdated) onBalanceUpdated();
    } catch (err: any) {
      console.error(err);
    } finally {
      setAssignSubmitting(false);
    }
  };

  const handleDeductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const pts = parseFloat(deductPoints);
    const avail = statement?.closing_balance || 0;
    if (isNaN(pts) || pts <= 0) {
      showToast('Please enter a valid positive number of points', 'error');
      return;
    }
    if (pts > avail) {
      showToast(`Cannot deduct ${pts} points. Available balance is only ${avail}.`, 'error');
      return;
    }

    setDeductSubmitting(true);
    try {
      await deductRewards({
        organisation_id: organisationId,
        points: pts,
        reference: deductReference.trim() || undefined,
        narration: deductNarration.trim() || undefined,
      });
      setDeductModalOpen(false);
      setDeductPoints('');
      setDeductNarration('');
      await fetchStatement(1);
      setCurrentPage(1);
      if (onBalanceUpdated) onBalanceUpdated();
    } catch (err: any) {
      console.error(err);
    } finally {
      setDeductSubmitting(false);
    }
  };

  const handleVoidSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEntryToVoid?.voucher_id) return;
    if (!voidReason.trim()) {
      showToast('Please provide a reason for voiding', 'error');
      return;
    }

    setVoidSubmitting(true);
    try {
      await voidRewardsVoucher(String(selectedEntryToVoid.voucher_id), {
        reason: voidReason.trim(),
      });
      setVoidModalOpen(false);
      setVoidReason('');
      setSelectedEntryToVoid(null);
      await fetchStatement(currentPage);
      if (onBalanceUpdated) onBalanceUpdated();
    } catch (err: any) {
      console.error(err);
    } finally {
      setVoidSubmitting(false);
    }
  };

  const filteredEntries = (statement?.entries || []).filter((e) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (e.voucher_number && e.voucher_number.toLowerCase().includes(q)) ||
      (e.narration && e.narration.toLowerCase().includes(q)) ||
      (e.reference && e.reference.toLowerCase().includes(q))
    );
  });

  return (
    <div style={rewardsStyles.container}>
      {/* 1. Rewards Overview Banner Card */}
      <div style={rewardsStyles.headerCard}>
        <div style={rewardsStyles.balanceGroup}>
          <div style={rewardsStyles.iconBox}>
            <Rewards3DIcon width="100%" height="100%" />
          </div>
          <div>
            <div style={rewardsStyles.balanceLabel}>
              Available Reward Points
            </div>
            <div style={rewardsStyles.balanceVal}>
              {(statement?.closing_balance || 0).toLocaleString()} <span style={rewardsStyles.ptsText}>pts</span>
            </div>
          </div>
        </div>

        <div style={rewardsStyles.metricCol}>
          <span style={rewardsStyles.metricLabelMuted}>Opening Balance</span>
          <span style={rewardsStyles.metricValDark}>
            {(statement?.opening_balance || 0).toLocaleString()} pts
          </span>
        </div>

        <div style={rewardsStyles.metricCol}>
          <span style={rewardsStyles.metricLabelGreen}>Points In (+)</span>
          <span style={rewardsStyles.metricValGreen}>
            +{((statement?.period_earned ?? statement?.total_earned) || 0).toLocaleString()} pts
          </span>
        </div>

        <div style={rewardsStyles.metricCol}>
          <span style={rewardsStyles.metricLabelRed}>Points Out (−)</span>
          <span style={rewardsStyles.metricValRed}>
            -{((statement?.period_spent ?? statement?.total_spent) || 0).toLocaleString()} pts
          </span>
        </div>

        {/* Quick Action Trigger Buttons */}
        <div style={rewardsStyles.actionGroup}>
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setDeductReference(`REW-DR-${Date.now()}`);
              setDeductModalOpen(true);
            }}
            disabled={(statement?.closing_balance || 0) <= 0}
            style={rewardsStyles.redeemBtn}
          >
            <Flame size={15} style={rewardsStyles.btnIcon} />
            Redeem Points
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={() => {
              setAssignReference(`REW-CR-${Date.now()}`);
              setAssignModalOpen(true);
            }}
          >
            <Award size={15} style={rewardsStyles.btnIcon} />
            + Assign Points
          </Button>
        </div>
      </div>

      {/* 2. Filter & Passbook Toolbar */}
      <div style={rewardsStyles.toolbar}>
        <div style={rewardsStyles.searchGroup}>
          <div style={rewardsStyles.relativeWidth100}>
            <Search size={15} color="#94a3b8" style={rewardsStyles.searchIcon} />
            <input
              type="text"
              placeholder="Search by voucher or narration..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={rewardsStyles.searchInput}
            />
          </div>
        </div>

        <div style={rewardsStyles.filterControls}>
          <span style={rewardsStyles.filterLabel}>Date Range:</span>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            style={rewardsStyles.dateInput}
          />
          <span style={rewardsStyles.toText}>to</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            style={rewardsStyles.dateInput}
          />
          <button
            type="button"
            onClick={handleExportCSV}
            title="Export CSV"
            style={rewardsStyles.toolbar}
          >
            <Download size={14} color="#059669" />
            <span style={rewardsStyles.btnFont}>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => fetchStatement(currentPage)}
            title="Refresh"
            style={rewardsStyles.pageBtn}
          >
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {/* 3. Detailed Passbook Ledger Table */}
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
                  Loading reward points passbook...
                </td>
              </tr>
            ) : filteredEntries.length === 0 ? (
              <tr>
                <td colSpan={9} style={rewardsStyles.tableCenterCell}>
                  <div style={rewardsStyles.emptyCol}>
                    <div style={rewardsStyles.emptyIconBox}>
                      <Rewards3DIcon width="100%" height="100%" />
                    </div>
                    <div style={rewardsStyles.emptyTitle}>
                      No reward transactions found for this organisation.
                    </div>
                    <Button
                      type="button"
                      variant="primary"
                      onClick={() => {
                        setAssignReference(`REW-CR-${Date.now()}`);
                        setAssignModalOpen(true);
                      }}
                      style={rewardsStyles.emptyActionBtn}
                    >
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

                let badgeStyle = e.entry_type === 'CREDIT' ? rewardsStyles.badgeEarned : rewardsStyles.badgeRedeemed;
                let badgeLabel = e.entry_type === 'CREDIT' ? 'EARNED' : 'REDEEMED';

                if (isReversal) {
                  badgeStyle = {
                    ...rewardsStyles.badgeEarned,
                    backgroundColor: '#f5f3ff',
                    color: '#7c3aed',
                    border: '1px solid #ddd6fe',
                  };
                  badgeLabel = 'REVERSAL';
                } else if (isVoided) {
                  badgeStyle = rewardsStyles.badgeVoided;
                  badgeLabel = 'VOIDED';
                }

                return (
                  <tr
                    key={e.id}
                    style={{
                      ...rewardsStyles.rowBase,
                      backgroundColor: isVoided ? '#f8fafc' : isReversal ? '#faf5ff' : undefined,
                      opacity: isVoided ? 0.7 : 1,
                    }}
                  >
                    <td style={rewardsStyles.tdMutedNowrap}>
                      {new Date(e.transaction_date).toLocaleDateString()}
                    </td>
                    <td style={rewardsStyles.tdDarkBold}>
                      <span style={{ textDecoration: isVoided ? 'line-through' : 'none' }}>
                        {e.voucher_number}
                      </span>
                    </td>
                    <td style={rewardsStyles.td}>
                      <span style={badgeStyle}>
                        {badgeLabel}
                      </span>
                    </td>
                    <td
                      style={{
                        ...rewardsStyles.tdRightEarned,
                        color: isReversal ? '#7c3aed' : '#059669',
                        textDecoration: isVoided ? 'line-through' : 'none',
                      }}
                    >
                      {e.entry_type === 'CREDIT'
                        ? isReversal
                          ? `+${((e.credit_points ?? e.points) || 0).toLocaleString()} (Restored)`
                          : `+${((e.credit_points ?? e.points) || 0).toLocaleString()}`
                        : '—'}
                    </td>
                    <td
                      style={{
                        ...rewardsStyles.tdRightRedeemed,
                        color: isReversal ? '#7c3aed' : '#e11d48',
                        textDecoration: isVoided ? 'line-through' : 'none',
                      }}
                    >
                      {e.entry_type === 'DEBIT'
                        ? isReversal
                          ? `-${((e.debit_points ?? e.points) || 0).toLocaleString()} (Reversed)`
                          : `-${((e.debit_points ?? e.points) || 0).toLocaleString()}`
                        : '—'}
                    </td>
                    <td style={rewardsStyles.tdRightBalance}>
                      {e.running_balance.toLocaleString()} pts
                    </td>
                    <td style={{ ...rewardsStyles.td, color: isVoided ? '#94a3b8' : '#334155' }}>
                      {e.narration || '—'}
                    </td>
                    <td style={rewardsStyles.tdMutedSmall}>
                      {e.reference || '—'}
                    </td>
                    <td style={rewardsStyles.tdAction}>
                      {isVoided ? (
                        <span style={rewardsStyles.voidedBadge}>
                          Voided
                        </span>
                      ) : isReversal ? (
                        <span style={rewardsStyles.dashMuted}>—</span>
                      ) : e.voucher_id ? (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedEntryToVoid(e);
                            setVoidReason('');
                            setVoidModalOpen(true);
                          }}
                          title="Void this voucher"
                          style={rewardsStyles.voidBtn}
                        >
                          <Ban size={11} />
                          Void
                        </button>
                      ) : (
                        '—'
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Bar */}
      {Math.ceil((statement?.total_count || 0) / pageSize) > 1 && (
        <div style={rewardsStyles.paginationBar}>
          <div>
            Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, statement?.total_count || 0)} of {statement?.total_count || 0} transactions
          </div>
          <div style={rewardsStyles.filterControls}>
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => {
                const prev = Math.max(1, currentPage - 1);
                setCurrentPage(prev);
                fetchStatement(prev);
              }}
              style={rewardsStyles.pageBtn}
            >
              <ChevronLeft size={14} />
              Previous
            </button>
            <span style={rewardsStyles.pageInfoBold}>
              Page {currentPage} of {Math.ceil((statement?.total_count || 0) / pageSize)}
            </span>
            <button
              type="button"
              disabled={currentPage >= Math.ceil((statement?.total_count || 0) / pageSize)}
              onClick={() => {
                const maxP = Math.ceil((statement?.total_count || 0) / pageSize);
                const next = Math.min(maxP, currentPage + 1);
                setCurrentPage(next);
                fetchStatement(next);
              }}
              style={rewardsStyles.pageBtn}
            >
              Next
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Assign Modal */}
      {assignModalOpen && (
        <div style={rewardsStyles.modalOverlay}>
          <div style={rewardsStyles.modalCard}>
            <h3 style={rewardsStyles.modalTitle}>
              Assign Points to {organisationName}
            </h3>
            <p style={rewardsStyles.modalSubtitle}>
              Credit organisation loyalty ledger & debit system liability
            </p>

            <form onSubmit={handleAssignSubmit} style={rewardsStyles.modalForm}>
              <div>
                <label style={rewardsStyles.inputLabel}>
                  Points to Credit *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="e.g. 500"
                  value={assignPoints}
                  onChange={(e) => setAssignPoints(e.target.value)}
                  required
                  style={rewardsStyles.inputField}
                />
              </div>

              <div>
                <label style={rewardsStyles.inputLabel}>
                  Reference / Order ID
                </label>
                <input
                  type="text"
                  placeholder="e.g. SO-10023"
                  value={assignReference}
                  onChange={(e) => setAssignReference(e.target.value)}
                  style={rewardsStyles.inputField}
                />
              </div>

              <div>
                <label style={rewardsStyles.inputLabel}>
                  Narration / Reason
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Festival purchase loyalty bonus"
                  value={assignNarration}
                  onChange={(e) => setAssignNarration(e.target.value)}
                  style={rewardsStyles.inputField}
                />
              </div>

              <div style={rewardsStyles.modalActions}>
                <Button type="button" variant="secondary" onClick={() => setAssignModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" disabled={assignSubmitting}>
                  {assignSubmitting ? 'Crediting...' : 'Confirm & Credit'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Deduct Modal */}
      {deductModalOpen && (
        <div style={rewardsStyles.modalOverlay}>
          <div style={rewardsStyles.modalCard}>
            <h3 style={rewardsStyles.modalTitle}>
              Redeem / Deduct Points from {organisationName}
            </h3>
            <p style={rewardsStyles.modalSubtitle}>
              Available Balance: <strong>{(statement?.closing_balance || 0).toLocaleString()} pts</strong>
            </p>

            <form onSubmit={handleDeductSubmit} style={rewardsStyles.modalForm}>
              <div>
                <label style={rewardsStyles.inputLabel}>
                  Points to Redeem *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max={statement?.closing_balance || 0}
                  placeholder="e.g. 200"
                  value={deductPoints}
                  onChange={(e) => setDeductPoints(e.target.value)}
                  required
                  style={rewardsStyles.inputField}
                />
              </div>

              <div>
                <label style={rewardsStyles.inputLabel}>
                  Reference / Invoice ID
                </label>
                <input
                  type="text"
                  placeholder="e.g. INV-9901"
                  value={deductReference}
                  onChange={(e) => setDeductReference(e.target.value)}
                  style={rewardsStyles.inputField}
                />
              </div>

              <div>
                <label style={rewardsStyles.inputLabel}>
                  Narration / Reason
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Redeemed for discount on invoice INV-9901"
                  value={deductNarration}
                  onChange={(e) => setDeductNarration(e.target.value)}
                  style={rewardsStyles.inputField}
                />
              </div>

              <div style={rewardsStyles.modalActions}>
                <Button type="button" variant="secondary" onClick={() => setDeductModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" disabled={deductSubmitting} style={rewardsStyles.dangerSubmitBtn}>
                  {deductSubmitting ? 'Redeeming...' : 'Confirm & Redeem'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Void Confirmation Modal */}
      {voidModalOpen && selectedEntryToVoid && (
        <div style={rewardsStyles.modalOverlay}>
          <div style={rewardsStyles.modalCard}>
            <h3 style={rewardsStyles.modalTitle}>
              Void Transaction: {selectedEntryToVoid.voucher_number}
            </h3>
            <p style={rewardsStyles.modalSubtitle}>
              This will create a double-entry reversing voucher in the ledger. Please state the reason for audit compliance.
            </p>

            <form onSubmit={handleVoidSubmit} style={rewardsStyles.modalForm}>
              <div>
                <label style={rewardsStyles.inputLabel}>
                  Reason for Voiding *
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="e.g. Inadvertent duplicate entry / Order cancelled / Customer dispute resolution"
                  value={voidReason}
                  onChange={(e) => setVoidReason(e.target.value)}
                  style={rewardsStyles.inputField}
                />
              </div>

              <div style={rewardsStyles.modalActions}>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setVoidModalOpen(false);
                    setSelectedEntryToVoid(null);
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" disabled={voidSubmitting} style={rewardsStyles.dangerSubmitBtn}>
                  {voidSubmitting ? 'Voiding...' : 'Confirm & Void Transaction'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
