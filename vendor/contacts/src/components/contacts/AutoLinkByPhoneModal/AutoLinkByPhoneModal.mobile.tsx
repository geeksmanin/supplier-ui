import React from 'react';
import { 
  X, Search, PhoneCall, Link2, CheckCircle2, AlertCircle, 
  Building2, User, Zap, RefreshCw, ListFilter, Check 
} from 'lucide-react';
import { Button, Input } from '@geeksman/core-ui';
import { autoLinkStyles } from './AutoLinkByPhoneModal.styles';
import { AutoLinkByPhoneModalReturn } from './useAutoLinkByPhoneModal';

export const AutoLinkByPhoneModalMobile: React.FC<AutoLinkByPhoneModalReturn> = ({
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
      <div 
        style={{
          ...autoLinkStyles.modalDialog,
          width: '100%',
          maxWidth: '100%',
          maxHeight: '92vh',
          borderRadius: '16px 16px 0 0',
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          margin: 0,
        }}
      >
        {/* Apple HIG Drag Handle Indicator */}
        <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '10px', paddingBottom: '4px' }}>
          <div style={{ width: '40px', height: '4px', borderRadius: '2px', backgroundColor: '#cbd5e1' }} />
        </div>

        {/* Header */}
        <div style={{ ...autoLinkStyles.header, padding: '0.75rem 1rem' }}>
          <div style={autoLinkStyles.headerTitleGroup}>
            <div style={autoLinkStyles.headerIcon}>
              <PhoneCall size={18} />
            </div>
            <div>
              <h3 style={{ ...autoLinkStyles.title, fontSize: '1rem' }}>
                Auto-Link Mobile
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            style={autoLinkStyles.closeBtn}
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab Selector */}
        <div style={{ ...autoLinkStyles.tabSelector, padding: '0 0.75rem' }}>
          <button
            onClick={() => setActiveTab('single')}
            style={autoLinkStyles.tabBtn(activeTab === 'single')}
          >
            <Search size={14} />
            <span>Single Lookup</span>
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
            <ListFilter size={14} />
            <span>Scan Report</span>
            {previewReport && previewReport.potential_links_count > 0 && (
              <span style={autoLinkStyles.tabBadge}>
                {previewReport.potential_links_count}
              </span>
            )}
          </button>
        </div>

        {/* Content Body */}
        <div style={{ ...autoLinkStyles.body, padding: '0.75rem' }}>

          {/* TAB 1: Single Mobile Lookup */}
          {activeTab === 'single' && (
            <>
              {/* Search Box */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
                <div style={autoLinkStyles.inputRelative}>
                  <Input
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        performSearch(phone);
                      }
                    }}
                    placeholder="Enter 10-digit mobile..."
                    style={{ ...autoLinkStyles.searchInput, width: '100%' }}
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
                  style={{ width: '100%', justifyContent: 'center' }}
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
                      <AlertCircle size={24} color="#ca8a04" style={autoLinkStyles.emptyIcon} />
                      <p style={autoLinkStyles.emptyTitle}>
                        No records found for "{phone}"
                      </p>
                    </div>
                  ) : (
                    <div style={autoLinkStyles.resultsCol}>
                      {searchResult?.is_linked ? (
                        <div style={autoLinkStyles.linkedBanner}>
                          <CheckCircle2 size={16} color="#16a34a" />
                          <span>Already Linked in database.</span>
                        </div>
                      ) : canLink ? (
                        <div style={{ ...autoLinkStyles.canLinkBanner, flexDirection: 'column', gap: '0.5rem' }}>
                          <div style={autoLinkStyles.canLinkBannerLeft}>
                            <Link2 size={16} color="#2563eb" />
                            <span>Matching phone found!</span>
                          </div>
                          <Button
                            variant="primary"
                            onClick={() => matchedContact && matchedOrg && handleLinkSpecific(matchedContact.id, matchedOrg.id)}
                            disabled={linking}
                            style={{ width: '100%', justifyContent: 'center' }}
                          >
                            <Link2 size={14} />
                            <span>{linking ? 'Linking...' : 'Auto-Link Now'}</span>
                          </Button>
                        </div>
                      ) : null}

                      {/* Stacked Cards for Mobile */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {/* Contact Card */}
                        <div style={autoLinkStyles.entityCard}>
                          <div style={autoLinkStyles.cardHeaderRow}>
                            <User size={14} color="#0284c7" />
                            <span style={autoLinkStyles.cardBadgeContact}>Contact</span>
                          </div>
                          {matchedContact ? (
                            <div>
                              <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{matchedContact.display_name}</div>
                              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>📞 {matchedContact.phone || matchedContact.mobile}</div>
                              {matchedContact.email && <div style={{ fontSize: '0.8rem', color: '#64748b' }}>✉️ {matchedContact.email}</div>}
                            </div>
                          ) : (
                            <div style={autoLinkStyles.emptyCardText}>No contact record</div>
                          )}
                        </div>

                        {/* Organisation Card */}
                        <div style={autoLinkStyles.entityCard}>
                          <div style={autoLinkStyles.cardHeaderRow}>
                            <Building2 size={14} color="#7c3aed" />
                            <span style={autoLinkStyles.cardBadgeOrg}>Organisation</span>
                          </div>
                          {matchedOrg ? (
                            <div>
                              <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{matchedOrg.name}</div>
                              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>📞 {matchedOrg.phone || matchedOrg.primary_contact_phone}</div>
                            </div>
                          ) : (
                            <div style={autoLinkStyles.emptyCardText}>No organisation record</div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {/* TAB 2: Scan Report */}
          {activeTab === 'preview' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <Button
                variant="secondary"
                onClick={handleGeneratePreview}
                disabled={previewLoading}
                style={{ width: '100%', justifyContent: 'center' }}
              >
                <RefreshCw size={14} className={previewLoading ? 'spin' : ''} />
                <span>{previewLoading ? 'Scanning...' : 'Scan Database'}</span>
              </Button>

              {previewReport && (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                    <div style={autoLinkStyles.statCardReady}>
                      <div style={autoLinkStyles.statLabelReady}>Ready</div>
                      <div style={autoLinkStyles.statValueReady}>{previewReport.potential_links_count}</div>
                    </div>
                    <div style={autoLinkStyles.statCardLinked}>
                      <div style={autoLinkStyles.statLabelLinked}>Linked</div>
                      <div style={autoLinkStyles.statValueLinked}>{previewReport.already_linked_count}</div>
                    </div>
                  </div>

                  {previewReport.potential_links_count > 0 && (
                    <Button
                      variant="primary"
                      onClick={handleProceedLinkAll}
                      disabled={executingLinkAll}
                      style={{ width: '100%', justifyContent: 'center' }}
                    >
                      <Zap size={14} />
                      <span>{executingLinkAll ? 'Linking...' : `Link All (${previewReport.potential_links_count})`}</span>
                    </Button>
                  )}

                  <Input
                    value={candidateSearchFilter}
                    onChange={e => setCandidateSearchFilter(e.target.value)}
                    placeholder="Filter candidates..."
                    style={{ width: '100%' }}
                  />

                  {filteredCandidates.map((c, idx) => {
                    const pairKey = `${c.organisation_id}:${c.contact_id}`;
                    const isLinkingThis = linkingPairKey === pairKey;
                    return (
                      <div 
                        key={pairKey || idx}
                        style={{
                          backgroundColor: '#ffffff',
                          borderRadius: '8px',
                          border: '1px solid #e2e8f0',
                          padding: '0.75rem',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.4rem'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{c.organisation_name}</div>
                            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{c.contact_name} (📞 {c.matched_phone})</div>
                          </div>
                          {c.is_already_linked ? (
                            <span style={autoLinkStyles.badgeLinked}>
                              <Check size={10} /> Linked
                            </span>
                          ) : (
                            <Button
                              variant="secondary"
                              onClick={() => handleLinkSingleCandidate(c)}
                              disabled={isLinkingThis}
                              style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                            >
                              {isLinkingThis ? 'Linking...' : 'Link'}
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </>
              )}
            </div>
          )}

        </div>

        {/* Footer */}
        <div style={{ ...autoLinkStyles.footer, padding: '0.75rem 1rem' }}>
          <Button variant="secondary" onClick={onClose} style={{ width: '100%', justifyContent: 'center' }}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AutoLinkByPhoneModalMobile;

