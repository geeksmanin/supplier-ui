import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Input, Select, useBranch, useRefreshOnVisible } from '@geeksman/core-ui';
import { Download, RefreshCw, PlusCircle, Scale, Layers } from 'lucide-react';
import { usePartyLedger } from '../../hooks/usePartyLedger';
import { VoucherEntriesDrawer } from '../ledger/VoucherEntriesDrawer';
import { LedgerSkeletonCards } from '../ledger/LedgerSkeletonCards';
import {
  balanceBadgePalette,
  formatINR,
  formatLedgerDate,
  type PartyStatementResponse,
} from '../ledger/partyLedger.types';
import { partyLedgerStyles as pStyles } from '../ledger/partyLedger.styles';
import { ledgerStyles } from './OrganisationLedgerTab.styles';

export interface OrganisationFinancialLedgerTabProps {
  organisationId: string;
  organisationName: string;
}

export const OrganisationFinancialLedgerTab: React.FC<OrganisationFinancialLedgerTabProps> = ({
  organisationId,
  organisationName,
}) => {
  const navigate = useNavigate();
  const { activeBranch, availableBranches } = useBranch();
  const [selectedBranch, setSelectedBranch] = useState<string>(() => {
    return activeBranch && activeBranch !== 'ALL' ? activeBranch : 'ALL';
  });

  useEffect(() => {
    if (activeBranch) {
      setSelectedBranch(activeBranch);
    }
  }, [activeBranch]);

  const [fromDate, setFromDate] = useState<string>(() => {
    const d = new Date();
    d.setMonth(d.getMonth() - 1);
    return d.toISOString().split('T')[0];
  });
  const [toDate, setToDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [statement, setStatement] = useState<PartyStatementResponse | null>(null);
  const [drawerVoucherId, setDrawerVoucherId] = useState<number | null>(null);
  const [drawerReference, setDrawerReference] = useState<string | null>(null);
  const { loading, getPartyStatement } = usePartyLedger();

  const fetchStatement = useCallback(async () => {
    if (!organisationId) return;
    const data = await getPartyStatement(organisationId, {
      from_date: fromDate || undefined,
      to_date: toDate || undefined,
      branch_code: selectedBranch === 'ALL' ? undefined : selectedBranch,
      limit: 200,
    });
    setStatement(data || null);
  }, [organisationId, fromDate, toDate, selectedBranch, getPartyStatement]);

  useEffect(() => {
    fetchStatement();
  }, [fetchStatement]);

  useRefreshOnVisible(() => {
    fetchStatement();
  });

  const handleExportCSV = () => {
    if (!statement?.entries?.length) return;
    const headers = ['Date', 'Voucher Number', 'Type', 'Reference', 'Branch', 'Narration', 'Debit', 'Credit', 'Running Balance', 'Position'];
    const rows = statement.entries.map((e) => [
      formatLedgerDate(e.transaction_date),
      e.voucher_number,
      e.voucher_type,
      e.reference || '',
      e.branch_code || '',
      `"${(e.narration || '').replace(/"/g, '""')}"`,
      e.debit || 0,
      e.credit || 0,
      e.running_balance,
      e.balance_type,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `${organisationName.replace(/\s+/g, '_')}_party_ledger_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const openingBadge = balanceBadgePalette(statement?.opening_balance_type);
  const closingBadge = balanceBadgePalette(statement?.closing_balance_type);

  return (
    <div style={ledgerStyles.container}>
      <div style={ledgerStyles.toolbar}>
        <div>
          <h3 style={ledgerStyles.title}>Party Financial Ledger</h3>
          <p style={ledgerStyles.subtitle}>
            {selectedBranch === 'ALL'
              ? `Unified double-entry debit/credit statement across all branches for ${organisationName}`
              : `Double-entry debit/credit statement for branch [${selectedBranch}] for ${organisationName}`}
          </p>
        </div>

        <div style={ledgerStyles.controlsGroup}>
          <Select
            value={selectedBranch}
            onChange={(val: any) => setSelectedBranch(val || 'ALL')}
            options={[
              { label: '🌐 All Branches (Consolidated)', value: 'ALL' },
              ...(availableBranches || []).map((b) => ({
                label: `[${b.code}] ${b.name || b.code}`,
                value: b.code,
              })),
            ]}
            style={{ minWidth: 200 }}
          />
          <Input
            type="date"
            value={fromDate}
            onChange={(e: any) => setFromDate(e.target.value)}
            style={ledgerStyles.dateInput}
          />
          <span style={ledgerStyles.toText}>to</span>
          <Input
            type="date"
            value={toDate}
            onChange={(e: any) => setToDate(e.target.value)}
            style={ledgerStyles.dateInput}
          />
          <Button
            variant="secondary"
            onClick={() => navigate(`/contacts/party-ledgers/${encodeURIComponent(organisationId)}/opening-balance`)}
            style={ledgerStyles.actionBtn}
          >
            Opening Bal
          </Button>
          <Button
            variant="primary"
            onClick={() => navigate(`/contacts/party-ledgers/new?organisation_id=${encodeURIComponent(organisationId)}`)}
            style={ledgerStyles.actionBtn}
          >
            <PlusCircle size={14} style={ledgerStyles.btnIcon} />
            Record Entry
          </Button>
          <Button
            variant="secondary"
            onClick={handleExportCSV}
            disabled={!statement?.entries?.length}
            style={ledgerStyles.actionBtn}
          >
            <Download size={14} style={ledgerStyles.btnIcon} />
            CSV
          </Button>
          <Button variant="secondary" onClick={fetchStatement} disabled={loading} style={ledgerStyles.actionBtn}>
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </Button>
        </div>
      </div>

      <div style={ledgerStyles.statsGrid}>
        <div style={ledgerStyles.statCardWhite}>
          <div style={ledgerStyles.statLabelMuted}>Opening Balance B/F</div>
          <div style={ledgerStyles.statValDark}>
            {formatINR(statement?.opening_balance_bf)}{' '}
            <span style={{ ...pStyles.pill, backgroundColor: openingBadge.bg, color: openingBadge.color }}>
              {openingBadge.label}
            </span>
          </div>
        </div>
        <div style={ledgerStyles.statCardGreen}>
          <div style={ledgerStyles.statLabelGreen}>Period Debits (+)</div>
          <div style={ledgerStyles.statValGreen}>{formatINR(statement?.period_debit)}</div>
        </div>
        <div style={ledgerStyles.statCardRed}>
          <div style={ledgerStyles.statLabelRed}>Period Credits (-)</div>
          <div style={ledgerStyles.statValRed}>{formatINR(statement?.period_credit)}</div>
        </div>
        <div style={ledgerStyles.statCardBlue}>
          <div style={ledgerStyles.statLabelBlue}>Closing Balance</div>
          <div style={ledgerStyles.statValDark}>
            {formatINR(statement?.closing_balance)}{' '}
            <span style={{ ...pStyles.pill, backgroundColor: closingBadge.bg, color: closingBadge.color }}>
              {closingBadge.label}
            </span>
          </div>
        </div>
      </div>

      <div style={ledgerStyles.tableContainer}>
        {loading ? (
          <LedgerSkeletonCards rows={5} />
        ) : !statement?.entries?.length ? (
          <div style={ledgerStyles.emptyBox}>
            <Scale size={36} style={ledgerStyles.emptyIcon} />
            <p style={pStyles.fieldLabel}>No transactions recorded for this period</p>
          </div>
        ) : (
          <div style={ledgerStyles.overflowAuto}>
            <table style={ledgerStyles.table}>
              <thead>
                <tr style={ledgerStyles.thRow}>
                  <th style={ledgerStyles.th}>Date</th>
                  <th style={ledgerStyles.th}>Voucher No.</th>
                  <th style={ledgerStyles.th}>Type</th>
                  <th style={ledgerStyles.th}>Reference</th>
                  <th style={ledgerStyles.th}>Branch</th>
                  <th style={ledgerStyles.th}>Narration</th>
                  <th style={ledgerStyles.thRight}>Debit (₹)</th>
                  <th style={ledgerStyles.thRight}>Credit (₹)</th>
                  <th style={ledgerStyles.thRight}>Running Balance</th>
                  <th style={ledgerStyles.thRight}>Drilldown</th>
                </tr>
              </thead>
              <tbody>
                <tr style={ledgerStyles.openingRow}>
                  <td style={ledgerStyles.tdMuted}>{fromDate}</td>
                  <td style={ledgerStyles.td}>—</td>
                  <td style={ledgerStyles.tdBoldPurple}>OPENING B/F</td>
                  <td style={ledgerStyles.td}>—</td>
                  <td style={ledgerStyles.td}>—</td>
                  <td style={ledgerStyles.tdMuted}>Balance brought forward</td>
                  <td style={ledgerStyles.tdRight}>—</td>
                  <td style={ledgerStyles.tdRight}>—</td>
                  <td style={ledgerStyles.tdRightBold}>
                    {formatINR(statement.opening_balance_bf)} ({openingBadge.label})
                  </td>
                  <td style={ledgerStyles.tdRight}>—</td>
                </tr>
                {statement.entries.map((e) => {
                  const rb = balanceBadgePalette(e.balance_type);
                  return (
                    <tr key={e.id} style={ledgerStyles.dataRow}>
                      <td style={ledgerStyles.tdNowrap}>{formatLedgerDate(e.transaction_date)}</td>
                      <td style={ledgerStyles.tdBold}>
                        <button
                          type="button"
                          style={pStyles.linkBtn}
                          onClick={() => {
                            setDrawerReference(null);
                            setDrawerVoucherId(e.voucher_id);
                          }}
                        >
                          {e.voucher_number}
                        </button>
                      </td>
                      <td style={ledgerStyles.td}>
                        <span style={ledgerStyles.voucherBadge}>{e.voucher_type}</span>
                      </td>
                      <td style={ledgerStyles.tdSlate}>
                        {e.reference ? (
                          <button
                            type="button"
                            style={pStyles.linkBtn}
                            onClick={() => {
                              setDrawerVoucherId(null);
                              setDrawerReference(e.reference || null);
                            }}
                          >
                            {e.reference}
                          </button>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td style={ledgerStyles.td}>
                        {e.branch_code ? <span style={pStyles.branchBadge}>{e.branch_code}</span> : '—'}
                      </td>
                      <td style={ledgerStyles.tdDarkSlate}>{e.narration || '—'}</td>
                      <td style={ledgerStyles.tdDebit}>{e.debit > 0 ? formatINR(e.debit) : '—'}</td>
                      <td style={ledgerStyles.tdDebit}>{e.credit > 0 ? formatINR(e.credit) : '—'}</td>
                      <td style={ledgerStyles.tdRightBold}>
                        {formatINR(e.running_balance)}{' '}
                        <span style={{ ...pStyles.pill, backgroundColor: rb.bg, color: rb.color }}>{rb.label}</span>
                      </td>
                      <td style={ledgerStyles.tdRight}>
                        <Button
                          variant="secondary"
                          onClick={() => {
                            setDrawerReference(null);
                            setDrawerVoucherId(e.voucher_id);
                          }}
                        >
                          <Layers size={12} /> Entries
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <VoucherEntriesDrawer
        isOpen={Boolean(drawerVoucherId || drawerReference)}
        voucherId={drawerVoucherId}
        reference={drawerReference}
        onClose={() => {
          setDrawerVoucherId(null);
          setDrawerReference(null);
        }}
        onVoided={fetchStatement}
      />
    </div>
  );
};
