import React from 'react';
import { createPortal } from 'react-dom';
import { styles } from './OrganisationList.mobile.styles';
import { useNavigate } from 'react-router-dom';
import { 
  Plus, Search, Building2, Eye, Check, Edit2, Globe, FileText, 
  Activity, ChevronDown, Trash2, Key, Mail, Phone, ExternalLink, 
  Calendar, Info, User, ArrowLeft, Download, ShieldCheck, 
  UserCheck, AlertTriangle, MapPin, CreditCard, Users, X, Filter
} from 'lucide-react';
import { OrganisationListProps } from './OrganisationList';
import { Organisation360Skeleton } from './Organisation360Skeleton';
import { OrganisationRewardsTab } from './OrganisationRewardsTab';
import { STATES_MAP, Select } from '@geeksman/core-ui';
import { BankAccountSectionMobile } from '../common/BankAccountSection';

const SkeletonOrganisationCard: React.FC = () => (
  <div style={styles.skeletonCard}>
    <div style={styles.skeletonPin} />
    <div style={styles.skeletonHeaderRow}>
      <div style={styles.skeletonHeaderLeft}>
        <div style={styles.skeletonAvatar} />
        <div style={styles.skeletonTitleGroup}>
          <div style={styles.skeletonTitleLine} />
          <div style={styles.skeletonSubtitleLine} />
        </div>
      </div>
      <div style={styles.skeletonHeaderRight}>
        <div style={styles.skeletonTagSmall} />
        <div style={styles.skeletonTagMed} />
      </div>
    </div>
    <div style={styles.skeletonFooterRow}>
      <div style={styles.skeletonPill} />
      <div style={styles.skeletonPill} />
      <div style={styles.skeletonPill} />
    </div>
  </div>
);

export const OrganisationListMobile: React.FC<OrganisationListProps> = (props) => {
  const navigate = useNavigate();
  const {
    selectedOrg, setSelectedOrg,
    routeOrgId, routeOrgLoading,
    activeBranch, availableBranches, isMultiBranch,
    columnFilters, setColumnFilters,
    childrenMap, loadingChildren,
    activeTab, setActiveTab,
    organisations,
    loading,
    currentPage, setCurrentPage,
    pageSize, setPageSize,
    totalItems,
    search, setSearch,
    showOrgDrawer, setShowOrgDrawer,
    isEditingOrg, setIsEditingOrg,
    showContactDrawer, setShowContactDrawer,
    showProductDrawer, setShowProductDrawer,
    showLicenseDrawer, setShowLicenseDrawer,
    showAddressDrawer, setShowAddressDrawer,
    code, setCode,
    autoGenerateCode, setAutoGenerateCode,
    name, setName,
    groups, setGroups,
    industries, setIndustries,
    categories, setCategories,
    triggerCreateMaster,
    organisationGroupId, setOrganisationGroupId,
    organisationGroupName, setOrganisationGroupName,
    parentOrgId, setParentOrgId,
    parentOrgName, setParentOrgName,
    asyncOrgsMap = {},
    setAsyncOrgsMap,
    industryId, setIndustryId,
    industryName, setIndustryName,
    businessCategoryId, setBusinessCategoryId,
    businessCategoryName, setBusinessCategoryName,
    orgCategory, setOrgCategory,
    orgType, setOrgType,
    constitutionType, setConstitutionType,
    remarks, setRemarks,
    isActive, setIsActive,
    mailingName, setMailingName,
    address, setAddress,
    state, setState,
    district, setDistrict,
    city, setCity,
    pinCode, setPinCode,
    mobileNo, setMobileNo,
    email, setEmail,
    website, setWebsite,
    contactPerson, setContactPerson,
    contactPersonDesignation, setContactPersonDesignation,
    taxNumber, setTaxNumber,
    gstDate, setGstDate,
    registrationNumber, setRegistrationNumber,
    regType, setRegType,
    placeOfSupply, setPlaceOfSupply,
    submitting,

    conSalutation, setConSalutation,
    conFullName, setConFullName,
    conParent, setConParent,
    conPin, setConPin,
    conAddr, setConAddr,
    conType, setConType,
    conProfession, setConProfession,
    conGroup, setConGroup,
    conReligion, setConReligion,
    conOptOutWA, setConOptOutWA,
    conGender, setConGender,
    conMobile, setConMobile,
    conSecPhone, setConSecPhone,
    conOffPhone, setConOffPhone,
    conEmail, setConEmail,
    conOptOutEmail, setConOptOutEmail,
    conSecEmail, setConSecEmail,
    conOptOutSecEmail, setConOptOutSecEmail,
    conDOB, setConDOB,
    conAnniversary, setConAnniversary,
    conStatus, setConStatus,
    conAssignedTo, setConAssignedTo,
    conAadhar, setConAadhar,
    conPan, setConPan,
    conPoints, setConPoints,
    conMapDesignation, setConMapDesignation,
    conMapDept, setConMapDept,
    conMapPOC, setConMapPOC,

    prodCustId, setProdCustId,
    prodCompetitor, setProdCompetitor,
    prodServiceProvider, setProdServiceProvider,
    prodAssignedTeam, setProdAssignedTeam,
    prodBrand, setProdBrand,
    prodName, setProdName,
    prodGroup, setProdGroup,
    prodQty, setProdQty,
    prodActiveQty, setProdActiveQty,
    prodActDate, setProdActDate,
    prodValidUpto, setProdValidUpto,
    prodStatus, setProdStatus,
    prodRemark, setProdRemark,

    licType, setLicType,
    licHeading, setLicHeading,
    licNumber, setLicNumber,
    licProduct, setLicProduct,
    licValidUpto, setLicValidUpto,
    licIssueDate, setLicIssueDate,
    licStatus, setLicStatus,

    addrType, setAddrType,
    addrLine, setAddrLine,
    addrArea, setAddrArea,
    addrPin, setAddrPin,
    addrCity, setAddrCity,
    addrState, setAddrState,
    addrPhone, setAddrPhone,
    addrEmail, setAddrEmail,

    tempBasic, setTempBasic,
    tempMailing, setTempMailing,
    tempStatutory, setTempStatutory,

    contactsMap,
    productsMap,
    licensesMap,
    addressesMap,
    leadsMap,
    activitiesMap,

    handleNameChange,
    handleOpenEditOrg,
    handleSaveOrganisation,
    handleAddContactMapping,
    handleAssignProduct,
    handleCreateLicense,
    handleAddAddress,
    getRenewalAmount,
    handleSelectOrg,
    rootOrganisations
  } = props;

  const [showB2T, setShowB2T] = React.useState(false);
  const [showFilterDrawer, setShowFilterDrawer] = React.useState(false);

  React.useEffect(() => {
    const handleScroll = (e: Event) => {
      const target = e.target as HTMLElement;
      if (target && target.scrollTop > 300) {
        setShowB2T(true);
      } else {
        setShowB2T(false);
      }
    };
    window.addEventListener('scroll', handleScroll, true);
    return () => window.removeEventListener('scroll', handleScroll, true);
  }, []);

  const scrollToTop = () => {
    const container = document.querySelector('main > div');
    if (container) {
      container.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const filteredOrgs = organisations;

  if (routeOrgId && (routeOrgLoading || !selectedOrg)) {
    return <Organisation360Skeleton />;
  }

  return (
    <div style={styles.container}>
      <style>{`
        @keyframes pulse360 {
          0% { opacity: 0.6; }
          50% { opacity: 1; }
          100% { opacity: 0.6; }
        }
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
      `}</style>
      {/* Detail View Mode */}
      {/* Directory List View */}
      <div style={styles.listWrapper}>
        
        {/* Single Top Search Bar with Icon-Only Filter Button */}
        <div style={styles.searchRow}>
          <div style={styles.searchWrap}>
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search organisations by name, code..."
              style={styles.searchInputModern}
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                style={styles.searchClearBtn}
              >
                <X size={14} />
              </button>
            )}
          </div>

          <button
            onClick={() => setShowFilterDrawer(true)}
            style={(organisationGroupId || industryId || businessCategoryId || orgCategory || orgType || isActive !== undefined) ? styles.filterToggleBtnActive : styles.filterToggleBtnDefault}
            title="Filter options"
          >
            <Filter size={18} color={(organisationGroupId || industryId || businessCategoryId || orgCategory || orgType || isActive !== undefined) ? '#2563eb' : '#64748b'} />
          </button>
        </div>

        <div>
          {loading && filteredOrgs.length === 0 ? (
            <div style={styles.skeletonListWrap}>
              {[1, 2, 3, 4, 5].map(idx => (
                <SkeletonOrganisationCard key={idx} />
              ))}
            </div>
          ) : filteredOrgs.length === 0 ? (
            <div style={styles.noData}>No organisations found matching search criteria.</div>
          ) : (
            <div style={styles.orgsTableCard}>
              {filteredOrgs.map((org, index) => {
                const phone = org.primary_contact_phone || org.mobile_no || org.phone || org.billing_address?.phone || '';
                const cleanPhone = phone.replace(/[^0-9+]/g, '');
                const gstNo = org.tax_number || org.gst_number || org.gstin || org.registration_number || '';

                return (
                  <div
                    key={org.id}
                    onClick={() => handleSelectOrg(org)}
                    style={index % 2 === 0 ? styles.orgItemRowEven : styles.orgItemRowOdd}
                  >
                    {/* Sleek Inline Serial Number Badge */}
                    <span style={styles.serialBadge}>
                      {index + 1}
                    </span>

                    {/* Glossy 3D SVG Organisation Emblem / Logo */}
                    <div style={styles.emblem3D}>
                      <Building2 size={20} color="#ffffff" style={styles.emblemDropShadow} />
                    </div>

                    <div style={styles.orgContentFlex}>
                      {/* Complete Organisation Name */}
                      <div style={styles.orgNameRow}>
                        <span style={styles.orgNameText}>
                          {org.name}
                        </span>
                      </div>

                      {/* Phone with Call & WhatsApp Action Links + GST Number */}
                      <div style={styles.orgMetaRow}>
                        {phone && (
                          <div style={styles.phoneMetaGroup}>
                            <a
                              href={`tel:${cleanPhone}`}
                              onClick={e => e.stopPropagation()}
                              style={styles.phoneActionLink}
                              title="Call Phone"
                            >
                              <Phone size={12} color="#0284c7" />
                              <span>{phone}</span>
                            </a>
                            <a
                              href={`https://wa.me/${cleanPhone}`}
                              target="_blank"
                              rel="noreferrer"
                              onClick={e => e.stopPropagation()}
                              style={styles.waActionLink}
                              title="Open WhatsApp"
                            >
                              <svg viewBox="0 0 24 24" width="13" height="13" fill="#22c55e">
                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.458 5.704 1.459h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                              </svg>
                            </a>
                          </div>
                        )}

                        {gstNo && (
                          <span style={styles.gstMetaBadge}>
                            GST: {gstNo}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        {organisations.length > 0 && (
          <div style={styles.paginationWrap}>
            <span style={styles.paginationText}>
              Showing <strong>{organisations.length}</strong> of <strong>{totalItems}</strong> organisations
            </span>

            {organisations.length < totalItems && (
              <button
                onClick={() => {
                  if (!loading) {
                    setPageSize(pageSize + 10);
                  }
                }}
                disabled={loading}
                style={styles.loadMoreBtn}
              >
                {loading ? 'Fetching next page...' : `Load More (${Math.max(0, totalItems - organisations.length)} remaining)`}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Floating Action Button (FAB) */}
      {createPortal(
        <button 
          onClick={() => navigate('/contacts-organisations/new')} 
          style={styles.fabButton}
          title="Add New Organisation"
        >
          <Plus size={26} color="#ffffff" />
        </button>,
        document.body
      )}

      {/* Slide-Up Filter Bottom Sheet Drawer */}
      {showFilterDrawer && createPortal(
        <>
          <div 
            onClick={() => setShowFilterDrawer(false)}
            style={styles.drawerOverlay}
          />
          <div style={styles.filterDrawerSheet}>
            <div style={styles.filterDrawerHeader}>
              <div style={styles.filterDrawerTitleWrap}>
                <Filter size={18} color="#2563eb" />
                <h3 style={styles.filterDrawerTitle}>Filter Organisations</h3>
              </div>
              <button
                onClick={() => setShowFilterDrawer(false)}
                style={styles.filterDrawerCloseBtn}
              >
                <X size={20} />
              </button>
            </div>

            <div style={styles.filterDrawerBody}>
              {(activeBranch === 'ALL' || isMultiBranch) && (
                <div>
                  <label style={styles.filterFieldLabel}>Branch</label>
                  <Select
                    value={columnFilters?.business_code || ''}
                    onChange={(val) => setColumnFilters && setColumnFilters({ ...(columnFilters || {}), business_code: (val as string) || '' })}
                    options={[
                      { value: '', label: 'All Branches' },
                      ...(availableBranches || []).map((b: any) => ({ value: b.code, label: `[${b.code}] ${b.name}` }))
                    ]}
                    placeholder="Select Branch"
                  />
                </div>
              )}

              <div>
                <label style={styles.filterFieldLabel}>Group</label>
                <Select
                  value={organisationGroupId || ''}
                  onChange={(val) => setOrganisationGroupId(val as string)}
                  options={[
                    { value: '', label: 'All Groups' },
                    ...groups.map(g => ({ value: g.id, label: g.name }))
                  ]}
                  placeholder="Select Group"
                />
              </div>

              <div>
                <label style={styles.filterFieldLabel}>Industry</label>
                <Select
                  value={industryId || ''}
                  onChange={(val) => setIndustryId(val as string)}
                  options={[
                    { value: '', label: 'All Industries' },
                    ...industries.map(i => ({ value: i.id, label: i.name }))
                  ]}
                  placeholder="Select Industry"
                />
              </div>

              <div>
                <label style={styles.filterFieldLabel}>Category</label>
                <Select
                  value={orgCategory || ''}
                  onChange={(val) => setOrgCategory(val as string)}
                  options={[
                    { value: '', label: 'All Categories' },
                    ...categories.map(c => ({ value: c.id, label: c.name }))
                  ]}
                  placeholder="Select Category"
                />
              </div>
            </div>

            <div style={styles.filterDrawerFooter}>
              <button
                type="button"
                onClick={() => {
                  setOrganisationGroupId('');
                  setIndustryId('');
                  setBusinessCategoryId('');
                  setOrgCategory('');
                  setOrgType('');
                  if (setColumnFilters) {
                    setColumnFilters({ ...(columnFilters || {}), business_code: '' });
                  }
                  setShowFilterDrawer(false);
                }}
                style={styles.filterResetBtn}
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setShowFilterDrawer(false)}
                style={styles.filterApplyBtn}
              >
                Apply Filters
              </button>
            </div>
          </div>
        </>,
        document.body
      )}

      {/* Floating Back to Top (B2T) Button */}
      {showB2T && createPortal(
        <button
          onClick={scrollToTop}
          style={{
            position: 'fixed',
            bottom: '136px',
            right: '20px',
            width: '42px',
            height: '42px',
            borderRadius: '50%',
            backgroundColor: 'rgba(37, 99, 235, 0.15)',
            border: '1px solid rgba(37, 99, 235, 0.3)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 9999,
            color: '#2563eb',
            animation: 'slideUp 0.2s ease-out'
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="18 15 12 9 6 15" />
          </svg>
        </button>,
        document.body
      )}

      {/* Organisation 360 View Modal Overlay */}
      {selectedOrg && createPortal(
        <>
          <div 
            onClick={() => setSelectedOrg(null)}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(15, 23, 42, 0.6)',
              backdropFilter: 'blur(4px)',
              zIndex: 99999
            }}
          />
          <div style={styles.detailDrawerSheet}>
            {/* Custom 360 Header with edit profile and red cross close button */}
            <div style={styles.detailDrawerHeader}>
              <div>
                <h2 style={styles.detailDrawerTitle}>{selectedOrg.name}</h2>
                <div style={styles.detailDrawerSubTitleRow}>
                  <span style={styles.codeBadge}>{selectedOrg.code}</span>
                  <span style={{
                    ...styles.statusBadge,
                    backgroundColor: selectedOrg.is_active ? '#e6f4ea' : '#fce8e6',
                    color: selectedOrg.is_active ? '#137333' : '#c5221f'
                  }}>
                    {selectedOrg.is_active ? 'ACTIVE' : 'INACTIVE'}
                  </span>
                </div>
              </div>
              <div style={styles.detailDrawerActionsRow}>
                <button 
                  type="button"
                  onClick={() => handleOpenEditOrg(selectedOrg)} 
                  style={styles.editProfileBtn}
                >
                  <Edit2 size={14} />
                  <span>Edit Profile</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedOrg(null)}
                  style={styles.closeCircleRedBtn}
                >
                  &times;
                </button>
              </div>
            </div>

            {/* Quick Stats Summary Grid */}
            <div style={styles.detailStatGrid}>
              <div style={styles.detailStatBox}>
                <span style={styles.detailStatLabel}>Contacts</span>
                <span style={styles.detailStatVal}>{contactsMap[selectedOrg.id]?.length || 0}</span>
              </div>
              <div style={styles.detailStatBox}>
                <span style={styles.detailStatLabel}>Products</span>
                <span style={styles.detailStatVal}>{productsMap[selectedOrg.id]?.length || 0}</span>
              </div>
              <div style={styles.detailStatBox}>
                <span style={styles.detailStatLabel}>Subscriptions</span>
                <span style={styles.detailStatVal}>{productsMap[selectedOrg.id]?.length || 0}</span>
              </div>
              <div style={styles.detailStatBox}>
                <span style={styles.detailStatLabel}>Renewal Due</span>
                <span style={styles.detailStatValBlue}>₹{(getRenewalAmount(selectedOrg.id)).toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Tab Navigation Menu */}
            <div style={styles.tabsContainer}>
              {['summary', 'statutory', 'contacts', 'subscriptions', 'rewards', 'addresses', 'leads', 'logs'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  style={{
                    ...styles.tabButton,
                    color: activeTab === tab ? '#2563eb' : '#64748b',
                    borderBottom: activeTab === tab ? '3px solid #2563eb' : '3px solid transparent',
                    fontWeight: activeTab === tab ? 700 : 500
                  }}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>

            {/* Scrollable Tab Content Panel */}
            <div style={{ ...styles.tabContentArea, flex: 1, overflowY: 'auto' }}>
              {activeTab === 'summary' && (
                <div style={styles.mobileCard}>
                  <h3 style={styles.sectionHeader}>Basic Info.</h3>
                  <div style={styles.mobileGrid}>
                    <div style={styles.gridItem}><span style={styles.gridLabel}>Constitution Type</span><span style={styles.gridValue}>{selectedOrg.constitution_type || 'N/A'}</span></div>
                    <div style={styles.gridItem}><span style={styles.gridLabel}>Org Group</span><span style={styles.gridValue}>{selectedOrg.organisation_group_name || 'N/A'}</span></div>
                    <div style={styles.gridItem}><span style={styles.gridLabel}>Parent Org</span><span style={styles.gridValue}>{selectedOrg.parent_organisation_name || 'Primary'}</span></div>
                    <div style={styles.gridItem}><span style={styles.gridLabel}>Industry</span><span style={styles.gridValue}>{selectedOrg.industry_name || 'N/A'}</span></div>
                    <div style={styles.gridItem}>
                      <span style={styles.gridLabel}>Categories</span>
                      {(() => {
                        const rawCats = selectedOrg.organisation_categories || selectedOrg.organisation_category_names;
                        const cats = Array.isArray(rawCats) && rawCats.length > 0
                          ? rawCats
                          : (selectedOrg.organisation_category && selectedOrg.organisation_category !== 'N/A' && selectedOrg.organisation_category !== '—')
                            ? selectedOrg.organisation_category.split(',').map((s: string) => s.trim()).filter(Boolean)
                            : [];
                        if (cats.length === 0) {
                          return <span style={styles.gridValue}>N/A</span>;
                        }
                        return (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '2px' }}>
                            {cats.map((cat: string, idx: number) => (
                              <span
                                key={idx}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  padding: '1px 6px',
                                  borderRadius: '4px',
                                  fontSize: '0.72rem',
                                  fontWeight: 600,
                                  backgroundColor: '#eff6ff',
                                  color: '#1d4ed8',
                                  border: '1px solid #dbeafe'
                                }}
                              >
                                {cat}
                              </span>
                            ))}
                          </div>
                        );
                      })()}
                    </div>
                    <div style={styles.gridItem}><span style={styles.gridLabel}>Type</span><span style={styles.gridValue}>{selectedOrg.organisation_type_name || selectedOrg.organisation_type || 'N/A'}</span></div>
                    <div style={styles.gridItem}><span style={styles.gridLabel}>Business Categories</span><span style={styles.gridValue}>{(Array.isArray(selectedOrg.business_categories) && selectedOrg.business_categories.length > 0) ? selectedOrg.business_categories.join(', ') : (selectedOrg.business_category_name || selectedOrg.business_category || 'N/A')}</span></div>
                    <div style={{ ...styles.gridItem, gridColumn: 'span 2' }}><span style={styles.gridLabel}>Remarks</span><span style={styles.gridValue}>{selectedOrg.remarks || selectedOrg.remark || 'N/A'}</span></div>
                  </div>

                  <h3 style={{ ...styles.sectionHeader, marginTop: '1.5rem' }}>Mailing Info.</h3>
                  <div style={styles.mobileGrid}>
                    <div style={{ ...styles.gridItem, gridColumn: 'span 2' }}><span style={styles.gridLabel}>Address</span><span style={styles.gridValue}>{selectedOrg.billing_address?.address_line1 || 'N/A'}, {selectedOrg.billing_address?.address_line2 || ''}</span></div>
                    <div style={styles.gridItem}><span style={styles.gridLabel}>State</span><span style={styles.gridValue}>{selectedOrg.billing_address?.state || 'N/A'}</span></div>
                    <div style={styles.gridItem}><span style={styles.gridLabel}>City/Place</span><span style={styles.gridValue}>{selectedOrg.billing_address?.city || 'N/A'}</span></div>
                    <div style={styles.gridItem}><span style={styles.gridLabel}>PIN Code</span><span style={styles.gridValue}>{selectedOrg.billing_address?.postal_code || 'N/A'}</span></div>
                    <div style={styles.gridItem}>
                      <span style={styles.gridLabel}>Phone No</span>
                      <span style={styles.gridValue}>
                        {selectedOrg.primary_contact_phone ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            <span>{selectedOrg.primary_contact_phone}</span>
                            <a href={`tel:${selectedOrg.primary_contact_phone.replace(/[^0-9+]/g, '')}`} style={{ display: 'inline-flex', color: '#3b82f6' }}>
                              <Phone size={12} />
                            </a>
                            <a href={`https://wa.me/${selectedOrg.primary_contact_phone.replace(/[^0-9+]/g, '')}`} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', color: '#22c55e' }}>
                              <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.458 5.704 1.459h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                              </svg>
                            </a>
                          </div>
                        ) : (
                          'N/A'
                        )}
                      </span>
                    </div>
                    <div style={{ ...styles.gridItem, gridColumn: 'span 2' }}><span style={styles.gridLabel}>E-Mail ID</span><span style={styles.gridValue}>{selectedOrg.primary_contact_email || 'N/A'}</span></div>
                    <div style={styles.gridItem}><span style={styles.gridLabel}>Contact Person</span><span style={styles.gridValue}>{selectedOrg.contact_person || 'N/A'}</span></div>
                    <div style={styles.gridItem}><span style={styles.gridLabel}>Designation</span><span style={styles.gridValue}>{selectedOrg.contact_person_designation || 'N/A'}</span></div>
                  </div>

                  {/* Child Organisations (Mobile) */}
                  <h3 style={{ ...styles.sectionHeader, marginTop: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span>Child Organisations ({(childrenMap?.[selectedOrg.id] || []).length})</span>
                    {loadingChildren && (
                      <span
                        style={{
                          display: 'inline-block',
                          width: '12px',
                          height: '12px',
                          border: '2px solid #93c5fd',
                          borderTopColor: '#2563eb',
                          borderRadius: '50%',
                          animation: 'spin 0.75s linear infinite'
                        }}
                      />
                    )}
                  </h3>
                  {loadingChildren && !(childrenMap?.[selectedOrg.id] || []).length ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
                      {[1, 2].map(k => (
                        <div
                          key={k}
                          style={{
                            padding: '0.75rem 0.85rem',
                            border: '1px solid #e2e8f0',
                            borderRadius: '8px',
                            backgroundColor: '#f8fafc',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '6px',
                            animation: 'pulse360 1.5s infinite ease-in-out'
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <div style={{ width: '55%', height: '14px', borderRadius: '4px', backgroundColor: '#cbd5e1' }} />
                            <div style={{ width: '25%', height: '12px', borderRadius: '4px', backgroundColor: '#e2e8f0' }} />
                          </div>
                          <div style={{ width: '40%', height: '10px', borderRadius: '4px', backgroundColor: '#e2e8f0' }} />
                        </div>
                      ))}
                    </div>
                  ) : !(childrenMap?.[selectedOrg.id] || []).length ? (
                    <div style={{ padding: '0.75rem', color: '#94a3b8', fontSize: '0.8rem', textAlign: 'center' }}>No child organisations linked.</div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
                      {(childrenMap?.[selectedOrg.id] || []).map((child: any) => (
                        <div
                          key={child.id}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleSelectOrg(child);
                          }}
                          style={{
                            padding: '0.65rem 0.85rem',
                            border: '1px solid #e2e8f0',
                            borderRadius: '8px',
                            backgroundColor: '#f8fafc',
                            cursor: 'pointer'
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#1d4ed8' }}>{child.name}</span>
                            <span style={{ fontSize: '0.7rem', color: '#475569', backgroundColor: '#e2e8f0', padding: '1px 5px', borderRadius: '4px' }}>
                              #{child.code || child.organisation_code}
                            </span>
                          </div>
                          <div style={{ display: 'flex', gap: '6px', marginTop: '4px', fontSize: '0.72rem', color: '#64748b' }}>
                            <span>{child.organisation_type_name || child.organisation_type || 'Customer'}</span>
                            <span>•</span>
                            <span>{child.status || 'Active'}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Bank Information Section */}
                  <div style={{ marginTop: '0.875rem' }}>
                    <BankAccountSectionMobile
                      entityType="ORGANISATION"
                      entityId={selectedOrg.id}
                      defaultAccountHolderName={selectedOrg.name}
                    />
                  </div>
                </div>
              )}

              {activeTab === 'statutory' && (
                <div style={styles.mobileCard}>
                  <h3 style={styles.sectionHeader}>Statutory Info.</h3>
                  <div style={styles.mobileGrid}>
                    <div style={{ ...styles.gridItem, gridColumn: 'span 2' }}><span style={styles.gridLabel}>GST No.</span><span style={styles.gridValue}>{selectedOrg.tax_number || 'N/A'}</span></div>
                    <div style={styles.gridItem}><span style={styles.gridLabel}>GST Date</span><span style={styles.gridValue}>{selectedOrg.gst_date || 'N/A'}</span></div>
                    <div style={styles.gridItem}><span style={styles.gridLabel}>Reg. Type</span><span style={styles.gridValue}>{selectedOrg.registration_type || 'N/A'}</span></div>
                    <div style={{ ...styles.gridItem, gridColumn: 'span 2' }}><span style={styles.gridLabel}>PAN No.</span><span style={styles.gridValue}>{selectedOrg.registration_number || 'N/A'}</span></div>
                  </div>
                </div>
              )}

              {activeTab === 'contacts' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <button onClick={() => setShowContactDrawer(true)} style={styles.mobileAddBtn}>
                    <Plus size={16} />
                    <span>Add Contact</span>
                  </button>
                  {(contactsMap[selectedOrg.id] || []).length === 0 ? (
                    <div style={styles.noData}>No contacts mapped.</div>
                  ) : (
                    (contactsMap[selectedOrg.id] || []).map(con => (
                      <div key={con.id} style={styles.cardItem}>
                        <div style={styles.cardHeaderRow}>
                          <div style={styles.avatarSmall}>
                            {con.fullName.substring(0, 1)}
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={styles.cardTitle}>{con.salutation} {con.fullName}</div>
                            <div style={styles.cardSubtitle}>{con.designation} • {con.department}</div>
                          </div>
                        </div>
                        <div style={styles.cardBodyDetails}>
                          <div style={styles.detailRow}><Phone size={14} color="#64748b" /><span>{con.mobileNo}</span></div>
                          <div style={styles.detailRow}><Mail size={14} color="#64748b" /><span>{con.primaryEmail}</span></div>
                          {con.aadharNo && <div style={styles.detailRow}><User size={14} color="#64748b" /><span>Aadhar: {con.aadharNo}</span></div>}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'subscriptions' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <button
                    onClick={() => {
                      window.location.hash = `/subscriptions/new?customerId=${selectedOrg.id}&customerName=${encodeURIComponent(selectedOrg.name || '')}`;
                    }}
                    style={styles.mobileAddBtn}
                  >
                    <Plus size={16} />
                    <span>New Product Subscription</span>
                  </button>
                  {(productsMap[selectedOrg.id] || []).length === 0 ? (
                    <div style={styles.noData}>No subscriptions assigned.</div>
                  ) : (
                    (productsMap[selectedOrg.id] || []).map(sub => (
                      <div
                        key={sub.id}
                        onClick={() => {
                          if (sub?.id) window.location.hash = `/subscriptions/${sub.id}/edit`;
                        }}
                        style={{ ...styles.cardItem, cursor: 'pointer' }}
                      >
                        <div style={styles.cardHeaderRow}>
                          <CreditCard size={20} color="#4f46e5" />
                          <div style={{ flex: 1, marginLeft: '0.5rem' }}>
                            <div style={styles.cardTitle}>{sub.productName}</div>
                            <div style={styles.cardSubtitle}>Brand: {sub.brand} • {sub.serviceProvider}</div>
                          </div>
                          <span style={{
                            ...styles.statusBadge,
                            backgroundColor: sub.status === 'Active' ? '#e6f4ea' : '#fce8e6',
                            color: sub.status === 'Active' ? '#137333' : '#c5221f'
                          }}>{sub.status}</span>
                        </div>
                        <div style={styles.cardBodyDetails}>
                          <div style={styles.detailRow}><span>Qty Assigned: <b>{sub.totalQuantity}</b></span></div>
                          <div style={styles.detailRow}><span>Active Users: <b>{sub.activeQuantity}</b></span></div>
                          <div style={styles.detailRow}><span>Valid Upto: <b>{sub.validUpto}</b></span></div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'rewards' && (
                <div style={{ padding: '0.5rem 0' }}>
                  <OrganisationRewardsTab
                    organisationId={selectedOrg.id}
                    organisationName={selectedOrg.name}
                  />
                </div>
              )}

              {activeTab === 'addresses' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <button onClick={() => setShowAddressDrawer(true)} style={styles.mobileAddBtn}>
                    <Plus size={16} />
                    <span>Add Location Address</span>
                  </button>
                  {(addressesMap[selectedOrg.id] || []).length === 0 ? (
                    <div style={styles.noData}>No addresses mapped.</div>
                  ) : (
                    (addressesMap[selectedOrg.id] || []).map(addr => (
                      <div key={addr.id} style={styles.cardItem}>
                        <div style={styles.cardHeaderRow}>
                          <MapPin size={18} color="#ef4444" />
                          <div style={{ flex: 1, marginLeft: '0.5rem' }}>
                            <div style={styles.cardTitle}>{addr.type} Address</div>
                            <div style={styles.cardSubtitle}>{addr.addressLine}, {addr.area}</div>
                            <div style={styles.cardSubtitle}>{addr.city}, {addr.state} - {addr.pin}</div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'leads' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {(leadsMap[selectedOrg.id] || []).length === 0 ? (
                    <div style={styles.noData}>No lead opportunities associated.</div>
                  ) : (
                    (leadsMap[selectedOrg.id] || []).map(ld => (
                      <div key={ld.id} style={styles.cardItem}>
                        <div style={styles.cardHeaderRow}>
                          <Activity size={18} color="#10b981" />
                          <div style={{ flex: 1, marginLeft: '0.5rem' }}>
                            <div style={styles.cardTitle}>{ld.leadName}</div>
                            <div style={styles.cardSubtitle}>Stage: {ld.stage} • Prob: {ld.probability}%</div>
                          </div>
                          <span style={styles.amountText}>₹{(ld.amount).toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'logs' && (
                <div style={styles.timelineContainer}>
                  {(activitiesMap[selectedOrg.id] || []).map(log => (
                    <div key={log.id} style={styles.timelineItem}>
                      <div style={styles.timelineDot} />
                      <div style={styles.timelineContent}>
                        <div style={styles.timelineHeader}>
                          <span style={styles.timelineType}>{log.type}</span>
                          <span style={styles.timelineTime}>{log.date} {log.time}</span>
                        </div>
                        <p style={styles.timelineDesc}>{log.description}</p>
                        <span style={styles.timelineUser}>By: {log.user}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>,
        document.body
      )}

      {/* --- Overlay Forms Rendered Full-screen on Mobile --- */}
      {showContactDrawer && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalHeader}>
            <h2 style={styles.modalTitle}>Add Contact Mapping</h2>
            <button onClick={() => setShowContactDrawer(false)} style={styles.modalCloseBtn}>✕</button>
          </div>
          <form onSubmit={handleAddContactMapping} style={styles.modalBody}>
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>Salutation</label>
              <Select
                value={conSalutation}
                onChange={val => setConSalutation(val)}
                options={[
                  { value: 'Mr.', label: 'Mr.' },
                  { value: 'Ms.', label: 'Ms.' },
                  { value: 'Dr.', label: 'Dr.' }
                ]}
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>Full Name</label>
              <input type="text" style={styles.formInput} value={conFullName} onChange={e => setConFullName(e.target.value)} required />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>Mobile Number</label>
              <input type="tel" style={styles.formInput} value={conMobile} onChange={e => setConMobile(e.target.value)} required />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>Email Address</label>
              <input type="email" style={styles.formInput} value={conEmail} onChange={e => setConEmail(e.target.value)} />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>Designation</label>
              <input type="text" style={styles.formInput} value={conMapDesignation} onChange={e => setConMapDesignation(e.target.value)} />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>Department</label>
              <input type="text" style={styles.formInput} value={conMapDept} onChange={e => setConMapDept(e.target.value)} />
            </div>

            <div style={styles.formFooterActions}>
              <button type="submit" style={styles.modalSubmitBtn}>Map Contact</button>
            </div>
          </form>
        </div>
      )}

      {showLicenseDrawer && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalHeader}>
            <h2 style={styles.modalTitle}>Create License Key</h2>
            <button onClick={() => setShowLicenseDrawer(false)} style={styles.modalCloseBtn}>✕</button>
          </div>
          <form onSubmit={handleCreateLicense} style={styles.modalBody}>
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>License Heading</label>
              <input type="text" style={styles.formInput} value={licHeading} onChange={e => setLicHeading(e.target.value)} required />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>License Number (Key)</label>
              <input type="text" style={styles.formInput} value={licNumber} onChange={e => setLicNumber(e.target.value)} required />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>Assigned Product</label>
              <input type="text" style={styles.formInput} value={licProduct} onChange={e => setLicProduct(e.target.value)} />
            </div>

            <div style={styles.formFooterActions}>
              <button type="submit" style={styles.modalSubmitBtn}>Create Key</button>
            </div>
          </form>
        </div>
      )}

      {showAddressDrawer && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalHeader}>
            <h2 style={styles.modalTitle}>Add Location Address</h2>
            <button onClick={() => setShowAddressDrawer(false)} style={styles.modalCloseBtn}>✕</button>
          </div>
          <form onSubmit={handleAddAddress} style={styles.modalBody}>
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>Address Type</label>
              <Select
                value={addrType}
                onChange={val => setAddrType(val as any)}
                options={[
                  { value: 'Billing', label: 'Billing' },
                  { value: 'Shipping', label: 'Shipping' },
                  { value: 'Primary', label: 'Primary' }
                ]}
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>Address Line</label>
              <input type="text" style={styles.formInput} value={addrLine} onChange={e => setAddrLine(e.target.value)} required />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>Area</label>
              <input type="text" style={styles.formInput} value={addrArea} onChange={e => setAddrArea(e.target.value)} />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>PIN Code</label>
              <input type="text" style={styles.formInput} value={addrPin} onChange={e => setAddrPin(e.target.value)} required />
            </div>

            <div style={styles.formFooterActions}>
              <button type="submit" style={styles.modalSubmitBtn}>Add Location</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

