import React from 'react';
import { createPortal } from 'react-dom';
import { styles } from './OrganisationList.mobile.styles';
import { 
  Plus, Search, Building2, Eye, Check, Edit2, Globe, FileText, 
  Activity, ChevronDown, Trash2, Key, Mail, Phone, ExternalLink, 
  Calendar, Info, User, ArrowLeft, Download, ShieldCheck, 
  UserCheck, AlertTriangle, MapPin, CreditCard, Users, X, Filter
} from 'lucide-react';
import { OrganisationListProps } from './OrganisationList';
import { Organisation360Skeleton } from './Organisation360Skeleton';
import { OrganisationRewardsTab } from './OrganisationRewardsTab';
import { STATES_MAP, Select, WhatsAppListItem, WhatsAppIcon } from '@geeksman/core-ui';
import { BankAccountSectionMobile } from '../common/BankAccountSection';
import { BusinessProfileStream } from './agents/staff/BusinessProfileStream';
import { OrganisationMobileOverlays } from './OrganisationMobileOverlays';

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

export const OrganisationListMobile: React.FC<OrganisationListProps & { onNavigateNew?: () => void }> = (props) => {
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

  const [showFilterDrawer, setShowFilterDrawer] = React.useState(false);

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
                  <WhatsAppListItem
                    key={org.id}
                    isMobile={true}
                    onClick={() => handleSelectOrg(org)}
                    data={{
                      id: String(org.id),
                      title: org.name,
                      subtitle: phone ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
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
                            <WhatsAppIcon width="13" height="13" fill="#22c55e" />
                          </a>
                        </span>
                      ) : (org.city || 'Tap to open profile chat'),
                      avatarBg: '#E7FCE3',
                      statusBadge: gstNo ? { label: gstNo, color: '#008069', bg: '#E7FCE3' } : undefined,
                    }}
                  />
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
      {!selectedOrg && createPortal(
        <button 
          onClick={() => { window.location.hash = '#/contacts-organisations/new'; }} 
          style={styles.fabButton}
          title="Add New Organisation"
        >
          <Plus size={26} color="#ffffff" />
        </button>,
        document.body
      )}

      {/* Organisation WhatsApp Chat View (shared BusinessProfileStream agent view) */}
      {selectedOrg && createPortal(
        <div
          data-testid="whatsapp-record-chat-view"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            backgroundColor: "#EFEAE2",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <BusinessProfileStream
            business={{
              id: selectedOrg.id,
              code: selectedOrg.code,
              name: selectedOrg.name,
              trade_name: selectedOrg.mailing_name || selectedOrg.name,
              gstin: selectedOrg.tax_number || selectedOrg.gst_number || selectedOrg.gstin || selectedOrg.registration_number,
              pan: selectedOrg.pan_number || selectedOrg.pan,
              is_active: selectedOrg.is_active,
              organisation_type: selectedOrg.organisation_type,
              primary_contact_phone: selectedOrg.primary_contact_phone || selectedOrg.mobile_no || selectedOrg.phone,
              primary_contact_email: selectedOrg.primary_contact_email || selectedOrg.email,
              short_address: [selectedOrg.city, selectedOrg.state, selectedOrg.pin_code].filter(Boolean).join(", "),
              contacts: contactsMap[selectedOrg.id] || [],
              addresses: addressesMap[selectedOrg.id] || [],
              bank_accounts: (selectedOrg as any).bank_accounts || [],
            } as any}
            onBack={() => setSelectedOrg(null)}
            onEdit={() => handleOpenEditOrg(selectedOrg)}
            onBusinessUpdated={() => {
              if (typeof (props as any).fetchOrganisations === "function") {
                (props as any).fetchOrganisations();
              } else if (typeof (props as any).onRefresh === "function") {
                (props as any).onRefresh();
              }
            }}
          />
        </div>,
        document.body
      )}

      <OrganisationMobileOverlays
        showFilterDrawer={showFilterDrawer}
        setShowFilterDrawer={setShowFilterDrawer}
        activeBranch={activeBranch}
        availableBranches={availableBranches}
        isMultiBranch={isMultiBranch}
        columnFilters={columnFilters}
        setColumnFilters={setColumnFilters}
        organisationGroupId={organisationGroupId}
        setOrganisationGroupId={setOrganisationGroupId}
        groups={groups}
        industryId={industryId}
        setIndustryId={setIndustryId}
        industries={industries}
        orgCategory={orgCategory}
        setOrgCategory={setOrgCategory}
        categories={categories}
        setBusinessCategoryId={setBusinessCategoryId}
        setOrgType={setOrgType}
        showContactDrawer={showContactDrawer}
        setShowContactDrawer={setShowContactDrawer}
        handleAddContactMapping={handleAddContactMapping}
        conSalutation={conSalutation}
        setConSalutation={setConSalutation}
        conFullName={conFullName}
        setConFullName={setConFullName}
        conMobile={conMobile}
        setConMobile={setConMobile}
        conEmail={conEmail}
        setConEmail={setConEmail}
        conMapDesignation={conMapDesignation}
        setConMapDesignation={setConMapDesignation}
        conMapDept={conMapDept}
        setConMapDept={setConMapDept}
        showLicenseDrawer={showLicenseDrawer}
        setShowLicenseDrawer={setShowLicenseDrawer}
        handleCreateLicense={handleCreateLicense}
        licHeading={licHeading}
        setLicHeading={setLicHeading}
        licNumber={licNumber}
        setLicNumber={setLicNumber}
        licProduct={licProduct}
        setLicProduct={setLicProduct}
        showAddressDrawer={showAddressDrawer}
        setShowAddressDrawer={setShowAddressDrawer}
        handleAddAddress={handleAddAddress}
        addrType={addrType}
        setAddrType={setAddrType}
        addrLine={addrLine}
        setAddrLine={setAddrLine}
        addrArea={addrArea}
        setAddrArea={setAddrArea}
        addrPin={addrPin}
        setAddrPin={setAddrPin}
      />
    </div>
  );
};

