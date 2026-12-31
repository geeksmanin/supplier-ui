import React from 'react';
import { Link2, CheckCircle2, Zap, RefreshCw, Check } from 'lucide-react';
import { Button, Input } from '@geeksman/core-ui';
import { autoLinkStyles } from './AutoLinkByPhoneModal.styles';
import type { AutoLinkByPhoneModalReturn } from './useAutoLinkByPhoneModal';

type AutoLinkPreviewTabProps = Pick<
  AutoLinkByPhoneModalReturn,
  | 'previewLoading'
  | 'previewReport'
  | 'executingLinkAll'
  | 'linkingPairKey'
  | 'filterUnlinkedOnly'
  | 'setFilterUnlinkedOnly'
  | 'candidateSearchFilter'
  | 'setCandidateSearchFilter'
  | 'handleGeneratePreview'
  | 'handleProceedLinkAll'
  | 'handleLinkSingleCandidate'
  | 'filteredCandidates'
>;

export const AutoLinkPreviewTab: React.FC<AutoLinkPreviewTabProps> = ({
  previewLoading,
  previewReport,
  executingLinkAll,
  linkingPairKey,
  filterUnlinkedOnly,
  setFilterUnlinkedOnly,
  candidateSearchFilter,
  setCandidateSearchFilter,
  handleGeneratePreview,
  handleProceedLinkAll,
  handleLinkSingleCandidate,
  filteredCandidates,
}) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
    {/* Scan Trigger Bar */}
    <div style={autoLinkStyles.scanBar}>
      <div style={autoLinkStyles.scanLeft}>
        <div style={autoLinkStyles.scanIconBox}>
          <Zap size={20} />
        </div>
        <div>
          <h4 style={autoLinkStyles.scanTitle}>
            8-Step Database Auto-Link Scanner
          </h4>
          <p style={autoLinkStyles.scanSubtitle}>
            Scans organizations in batches, extracts phones, checks mappings, and generates a preview report for user review.
          </p>
        </div>
      </div>
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <Button
          variant="secondary"
          onClick={handleGeneratePreview}
          disabled={previewLoading}
          style={autoLinkStyles.scanRefreshBtn}
        >
          <RefreshCw size={14} className={previewLoading ? 'spin' : ''} />
          <span>{previewLoading ? 'Scanning Database...' : 'Scan & Refresh Preview'}</span>
        </Button>
      </div>
    </div>

    {/* Summary Stats Cards */}
    {previewReport && (
      <div style={autoLinkStyles.statsGrid}>
        <div style={autoLinkStyles.statCardNormal}>
          <div style={autoLinkStyles.statLabelDim}>Organisations Scanned</div>
          <div style={autoLinkStyles.statValueDark}>
            {previewReport.total_organisations_scanned}
          </div>
        </div>
        <div style={autoLinkStyles.statCardNormal}>
          <div style={autoLinkStyles.statLabelDim}>Contacts Scanned</div>
          <div style={autoLinkStyles.statValueDark}>
            {previewReport.total_contacts_scanned}
          </div>
        </div>
        <div style={autoLinkStyles.statCardReady}>
          <div style={autoLinkStyles.statLabelReady}>Ready to Link</div>
          <div style={autoLinkStyles.statValueReady}>
            {previewReport.potential_links_count}
          </div>
        </div>
        <div style={autoLinkStyles.statCardLinked}>
          <div style={autoLinkStyles.statLabelLinked}>Already Linked</div>
          <div style={autoLinkStyles.statValueLinked}>
            {previewReport.already_linked_count}
          </div>
        </div>
      </div>
    )}

    {/* Filter and Action Header */}
    {previewReport && (
      <div style={autoLinkStyles.filterActionRow}>
        <div style={autoLinkStyles.filterLeftGroup}>
          <Input
            value={candidateSearchFilter}
            onChange={e => setCandidateSearchFilter(e.target.value)}
            placeholder="Filter by organisation, contact, or phone..."
            style={autoLinkStyles.filterInput}
          />
          <label style={autoLinkStyles.checkboxLabel}>
            <input
              type="checkbox"
              checked={filterUnlinkedOnly}
              onChange={e => setFilterUnlinkedOnly(e.target.checked)}
            />
            <span>Show unlinked candidates only</span>
          </label>
        </div>

        {/* Primary "Proceed to Link All" Action Button */}
        {previewReport.potential_links_count > 0 && (
          <Button
            variant="primary"
            onClick={handleProceedLinkAll}
            disabled={executingLinkAll}
            style={autoLinkStyles.proceedAllBtn}
          >
            <Zap size={16} />
            <span>
              {executingLinkAll ? 'Linking All Records...' : `Proceed to Link All (${previewReport.potential_links_count} Candidates)`}
            </span>
          </Button>
        )}
      </div>
    )}

    {/* Candidate Table / Report Display */}
    {previewLoading ? (
      <div style={autoLinkStyles.loadingBox}>
        <RefreshCw size={24} className="spin" style={{ margin: '0 auto 0.5rem auto', color: '#0284c7' }} />
        <p style={{ margin: 0, fontWeight: 600 }}>Scanning organisations in batches and matching phone numbers...</p>
      </div>
    ) : previewReport ? (
      filteredCandidates.length === 0 ? (
        <div style={autoLinkStyles.emptyScanBox}>
          <CheckCircle2 size={32} color="#16a34a" style={{ margin: '0 auto 0.5rem auto' }} />
          <p style={{ fontWeight: 600, color: '#1e293b', margin: 0 }}>
            No unlinked candidates found matching the criteria.
          </p>
          <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.25rem' }}>
            All organisations and contacts sharing identical mobile numbers are either linked or no matches exist.
          </p>
        </div>
      ) : (
        <div style={autoLinkStyles.tableWrap}>
          <table style={autoLinkStyles.table}>
            <thead style={autoLinkStyles.thead}>
              <tr>
                <th style={autoLinkStyles.thLeft}>Organisation</th>
                <th style={autoLinkStyles.thLeft}>Contact Person</th>
                <th style={autoLinkStyles.thLeft}>Matched Phone</th>
                <th style={autoLinkStyles.thCenter}>Status</th>
                <th style={autoLinkStyles.thRight}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredCandidates.map((c, idx) => {
                const pairKey = `${c.organisation_id}:${c.contact_id}`;
                const isLinkingThis = linkingPairKey === pairKey;
                return (
                  <tr
                    key={pairKey || idx}
                    style={autoLinkStyles.tr(idx % 2 === 0)}
                  >
                    <td style={autoLinkStyles.td}>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>{c.organisation_name}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{c.organisation_code}</div>
                    </td>
                    <td style={autoLinkStyles.td}>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>{c.contact_name}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{c.contact_code}</div>
                    </td>
                    <td style={autoLinkStyles.tdPhone}>
                      📞 {c.matched_phone}
                    </td>
                    <td style={autoLinkStyles.tdCenter}>
                      {c.is_already_linked ? (
                        <span style={autoLinkStyles.badgeLinked}>
                          <Check size={12} />
                          Linked
                        </span>
                      ) : (
                        <span style={autoLinkStyles.badgeReady}>
                          Ready to Link
                        </span>
                      )}
                    </td>
                    <td style={autoLinkStyles.tdRight}>
                      {c.is_already_linked ? (
                        <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>Connected</span>
                      ) : (
                        <Button
                          variant="secondary"
                          onClick={() => handleLinkSingleCandidate(c)}
                          disabled={isLinkingThis}
                          style={autoLinkStyles.linkPairBtn}
                        >
                          <Link2 size={12} style={{ marginRight: '0.25rem' }} />
                          <span>{isLinkingThis ? 'Linking...' : 'Link Pair'}</span>
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )
    ) : null}
  </div>
);
