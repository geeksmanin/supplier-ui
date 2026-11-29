import React from 'react';
import { 
  X, Search, PhoneCall, Link2, CheckCircle2, AlertCircle, 
  Building2, User, Zap, RefreshCw, ArrowRight, ListFilter, Check 
} from 'lucide-react';
import { Button, Input } from '@geeksman/core-ui';
import { autoLinkStyles } from './AutoLinkByPhoneModal.styles';
import { AutoLinkByPhoneModalReturn } from './useAutoLinkByPhoneModal';

export const AutoLinkByPhoneModalDesktop: React.FC<AutoLinkByPhoneModalReturn> = ({
  onClose,
  phone,
  setPhone,
  searching,
  hasSearched,
  searchResult,
  linking,
  activeTab,
  setActiveTab,
  previewLoading,
  previewReport,
  executingLinkAll,
  linkingPairKey,
  filterUnlinkedOnly,
  setFilterUnlinkedOnly,
  candidateSearchFilter,
  setCandidateSearchFilter,
  performSearch,
  handleLinkSpecific,
  handleGeneratePreview,
  handleProceedLinkAll,
  handleLinkSingleCandidate,
  matchedContact,
  matchedOrg,
  canLink,
  filteredCandidates,
}) => {
  return (
    <div style={autoLinkStyles.overlay}>
      <div style={autoLinkStyles.modalDialog}>
        {/* Header */}
        <div style={autoLinkStyles.header}>
          <div style={autoLinkStyles.headerTitleGroup}>
            <div style={autoLinkStyles.headerIcon}>
              <PhoneCall size={22} />
            </div>
            <div>
              <h2 style={autoLinkStyles.title}>
                Auto-Link Contact & Organisation by Mobile
              </h2>
              <p style={autoLinkStyles.subtitle}>
                Preview matching records by phone number and proceed to link contacts with organisations.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            style={autoLinkStyles.closeBtn}
          >
            <X size={20} />
          </button>
        </div>

        {/* Tab Selector */}
        <div style={autoLinkStyles.tabSelector}>
          <button
            onClick={() => setActiveTab('single')}
            style={autoLinkStyles.tabBtn(activeTab === 'single')}
          >
            <Search size={16} />
            <span>Single Mobile Lookup</span>
          </button>
          <button
            onClick={() => {
              setActiveTab('preview');
              if (!previewReport && !previewLoading) {
                handleGeneratePreview();
              }
            }}
            style={autoLinkStyles.tabBtn(activeTab === 'preview')}
          >
            <ListFilter size={16} />
            <span>Scan & Preview Report (8-Step Pipeline)</span>
            {previewReport && previewReport.potential_links_count > 0 && (
              <span style={autoLinkStyles.tabBadge}>
                {previewReport.potential_links_count}
              </span>
            )}
          </button>
        </div>

        {/* Content Body */}
        <div style={autoLinkStyles.body}>

          {/* TAB 1: Single Mobile Lookup */}
          {activeTab === 'single' && (
            <>
              {/* Search Box */}
              <div style={autoLinkStyles.searchBox}>
                <div style={autoLinkStyles.inputRelative}>
                  <Input
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        performSearch(phone);
                      }
                    }}
                    placeholder="Enter 10-digit mobile number (e.g. 9422511463)..."
                    style={autoLinkStyles.searchInput}
                    autoFocus
                  />
                  {phone && (
                    <button
                      onClick={() => {
                        setPhone('');
                      }}
                      style={autoLinkStyles.clearInputBtn}
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
                <Button
                  variant="primary"
                  onClick={() => performSearch(phone)}
                  disabled={searching}
                  style={autoLinkStyles.searchActionBtn}
                >
                  <Search size={16} />
                  <span>{searching ? 'Searching...' : 'Search Mobile'}</span>
                </Button>
              </div>

              {/* Search Results Area */}
              {hasSearched && (
                <div>
                  {(!searchResult?.contacts?.length && !searchResult?.organisations?.length) ? (
                    <div style={autoLinkStyles.emptyResultsBox}>
                      <AlertCircle size={28} color="#ca8a04" style={autoLinkStyles.emptyIcon} />
                      <p style={autoLinkStyles.emptyTitle}>
                        No matching Contact or Organisation found for "{phone}"
                      </p>
                      <p style={autoLinkStyles.emptySubtitle}>
                        Verify the mobile number or switch to the <strong>Scan & Preview Report</strong> tab to scan all records.
                      </p>
                    </div>
                  ) : (
                    <div style={autoLinkStyles.resultsCol}>
                      {/* Status Banner */}
                      {searchResult?.is_linked ? (
                        <div style={autoLinkStyles.linkedBanner}>
                          <CheckCircle2 size={18} color="#16a34a" />
                          <span>Already Linked: Contact and Organisation are properly connected in the database.</span>
                        </div>
                      ) : canLink ? (
                        <div style={autoLinkStyles.canLinkBanner}>
                          <div style={autoLinkStyles.canLinkBannerLeft}>
                            <Link2 size={18} color="#2563eb" />
                            <span>Matching phone number found! These records can be linked.</span>
                          </div>
                          <Button
                            variant="primary"
                            onClick={() => matchedContact && matchedOrg && handleLinkSpecific(matchedContact.id, matchedOrg.id)}
                            disabled={linking}
                            style={autoLinkStyles.linkNowBtn}
                          >
                            <Link2 size={14} />
                            <span>{linking ? 'Linking...' : 'Auto-Link Contact & Organisation'}</span>
                          </Button>
                        </div>
                      ) : (
                        <div style={autoLinkStyles.missingMatchBanner}>
                          <AlertCircle size={18} />
                          <span>
                            {!matchedContact && 'Organisation found, but no matching Contact record exists with this mobile number.'}
                            {!matchedOrg && 'Contact found, but no matching Organisation record exists with this mobile number.'}
                          </span>
                        </div>
                      )}

                      {/* Side-by-Side Comparison */}
                      <div style={autoLinkStyles.comparisonGrid}>
                        {/* Contact Card */}
                        <div style={autoLinkStyles.entityCard}>
                          <div style={autoLinkStyles.cardHeaderRow}>
                            <User size={16} color="#0284c7" />
                            <span style={autoLinkStyles.cardBadgeContact}>
                              Contact Person
                            </span>
                          </div>
                          {matchedContact ? (
                            <div>
                              <h4 style={autoLinkStyles.entityName}>
                                {matchedContact.display_name}
                              </h4>
                              <div style={autoLinkStyles.entityCodePill}>
                                {matchedContact.code}
                              </div>
                              <div style={autoLinkStyles.detailsList}>
                                <div>📞 <strong>Phone:</strong> {matchedContact.phone || matchedContact.mobile || 'N/A'}</div>
                                {matchedContact.email && <div>✉️ <strong>Email:</strong> {matchedContact.email}</div>}
                                <div style={autoLinkStyles.statusSubRow}>
                                  Org Status: {matchedContact.organisation_name ? (
                                    <span style={{ color: '#16a34a', fontWeight: 600 }}>Linked to {matchedContact.organisation_name}</span>
                                  ) : (
                                    <span style={{ color: '#d97706', fontWeight: 600 }}>Unlinked</span>
                                  )}
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div style={autoLinkStyles.emptyCardText}>
                              No contact found with this mobile number.
                            </div>
                          )}
                        </div>

                        {/* Middle Link Icon */}
                        <div style={autoLinkStyles.middleIconWrap(Boolean(searchResult?.is_linked))}>
                          <div style={autoLinkStyles.middleIconCircle(Boolean(searchResult?.is_linked))}>
                            {searchResult?.is_linked ? <CheckCircle2 size={20} color="#16a34a" /> : <ArrowRight size={18} />}
                          </div>
                        </div>

                        {/* Organisation Card */}
                        <div style={autoLinkStyles.entityCard}>
                          <div style={autoLinkStyles.cardHeaderRow}>
                            <Building2 size={16} color="#7c3aed" />
                            <span style={autoLinkStyles.cardBadgeOrg}>
                              Organisation Record
                            </span>
                          </div>
                          {matchedOrg ? (
                            <div>
                              <h4 style={autoLinkStyles.entityName}>
                                {matchedOrg.name}
                              </h4>
                              <div style={autoLinkStyles.orgCodePill}>
                                {matchedOrg.code}
                              </div>
                              <div style={autoLinkStyles.detailsList}>
                                {matchedOrg.primary_contact_name && (
                                  <div>👤 <strong>Contact Person:</strong> {matchedOrg.primary_contact_name}</div>
                                )}
                                <div>📞 <strong>Phone:</strong> {matchedOrg.phone || matchedOrg.primary_contact_phone || 'N/A'}</div>
                                <div style={autoLinkStyles.statusSubRow}>
                                  Linked Contacts: <strong>{matchedOrg.linked_contacts_count}</strong>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div style={autoLinkStyles.emptyCardText}>
                              No organisation found with this mobile number.
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {/* TAB 2: 8-Step Auto-Link Preview Report & Confirmation */}
          {activeTab === 'preview' && (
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
          )}

        </div>

        {/* Footer */}
        <div style={autoLinkStyles.footer}>
          <Button variant="secondary" onClick={onClose} style={autoLinkStyles.closeFooterBtn}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AutoLinkByPhoneModalDesktop;

