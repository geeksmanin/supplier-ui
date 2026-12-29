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
import { STATES_MAP, Select, WhatsAppListItem } from '@geeksman/core-ui';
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
                            <svg viewBox="0 0 24 24" width="13" height="13" fill="#22c55e">
                              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.458 5.704 1.459h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                            </svg>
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

