import React from 'react';
import { 
  X, Search, PhoneCall, Link2, CheckCircle2, AlertCircle, 
  Building2, User, ArrowRight, ListFilter 
} from 'lucide-react';
import { Button, Input } from '@geeksman/core-ui';
import { autoLinkStyles } from './AutoLinkByPhoneModal.styles';
import { AutoLinkByPhoneModalReturn } from './useAutoLinkByPhoneModal';
import { AutoLinkPreviewTab } from './AutoLinkPreviewTab';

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
                  <span>Search Mobile</span>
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
            <AutoLinkPreviewTab
              previewLoading={previewLoading}
              previewReport={previewReport}
              executingLinkAll={executingLinkAll}
              linkingPairKey={linkingPairKey}
              filterUnlinkedOnly={filterUnlinkedOnly}
              setFilterUnlinkedOnly={setFilterUnlinkedOnly}
              candidateSearchFilter={candidateSearchFilter}
              setCandidateSearchFilter={setCandidateSearchFilter}
              handleGeneratePreview={handleGeneratePreview}
              handleProceedLinkAll={handleProceedLinkAll}
              handleLinkSingleCandidate={handleLinkSingleCandidate}
              filteredCandidates={filteredCandidates}
            />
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

