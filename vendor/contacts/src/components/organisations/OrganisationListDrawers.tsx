import React from 'react';
import { OrganisationListProps } from './OrganisationList';
import { STATES_MAP, Select, Input, Button } from '@geeksman/core-ui';
import { Check, Paperclip } from 'lucide-react';
import { drawerStyles } from './OrganisationListDrawers.styles';

interface OrganisationListDrawersProps extends OrganisationListProps {
  selectedContactDetail: any;
  setSelectedContactDetail: any;
  selectedSubscriptionDetail: any;
  setSelectedSubscriptionDetail: any;
  licAttachmentName: any;
  setLicAttachmentName: any;
  setLicensesMap: any;
  styles: Record<string, React.CSSProperties>;
}

export const OrganisationListDrawers: React.FC<OrganisationListDrawersProps> = (props) => {
  const {
    showOrgDrawer, setShowOrgDrawer,
    isEditingOrg,
    handleSaveOrganisation,
    code, setCode,
    autoGenerateCode, setAutoGenerateCode,
    name, handleNameChange,
    constitutionType, setConstitutionType,
    organisationGroupId, setOrganisationGroupId,
    groups,
    parentOrgId, setParentOrgId,
    parentOrgName, setParentOrgName,
    rootOrganisations,
    asyncOrgsMap = {},
    setAsyncOrgsMap,
    industryId, setIndustryId,
    industries,
    orgCategory, setOrgCategory,
    categories,
    types,
    orgType, setOrgType,
    isActive, setIsActive,
    masterCreateConfig, setMasterCreateConfig,
    masterCodeExists, isMasterValidatingCode, hasMasterValidatedCode,
    triggerCreateMaster, handleCreateMaster,
    remarks, setRemarks,
    mailingName, setMailingName,
    address, setAddress,
    state, setState,
    district, setDistrict,
    city, setCity,
    pinCode, setPinCode,
    mobileNo, setMobileNo,
    email, setEmail,
    contactPerson, setContactPerson,
    contactPersonDesignation, setContactPersonDesignation,
    taxNumber, setTaxNumber,
    gstDate, setGstDate,
    registrationNumber, setRegistrationNumber,
    regType, setRegType,
    placeOfSupply, setPlaceOfSupply,
    submitting,
    selectedOrg,
    showContactDrawer, setShowContactDrawer,
    handleAddContactMapping,
    conSalutation, setConSalutation,
    conFullName, setConFullName,
    conParent, setConParent,
    conProfession, setConProfession,
    conPin, setConPin,
    conGroup, setConGroup,
    conAddr, setConAddr,
    conType, setConType,
    conReligion, setConReligion,
    conGender, setConGender,
    conMobile, setConMobile,
    conSecPhone, setConSecPhone,
    conOffPhone, setConOffPhone,
    conEmail, setConEmail,
    conSecEmail, setConSecEmail,
    conDOB, setConDOB,
    conAnniversary, setConAnniversary,
    conAadhar, setConAadhar,
    conPan, setConPan,
    conPoints, setConPoints,
    conAssignedTo, setConAssignedTo,
    conOptOutWA, setConOptOutWA,
    conOptOutEmail, setConOptOutEmail,
    conOptOutSecEmail, setConOptOutSecEmail,
    conMapDesignation, setConMapDesignation,
    conMapDept, setConMapDept,
    conMapPOC, setConMapPOC,
    showProductDrawer, setShowProductDrawer,
    handleAssignProduct,
    prodCustId, setProdCustId,
    prodCompetitor, setProdCompetitor,
    prodServiceProvider, setProdServiceProvider,
    prodAssignedTeam, setProdAssignedTeam,
    prodBrand, setProdBrand,
    prodName, setProdName,
    prodGroup,
    prodQty, setProdQty,
    prodActiveQty, setProdActiveQty,
    prodActDate, setProdActDate,
    prodValidUpto, setProdValidUpto,
    prodStatus, setProdStatus,
    prodRemark, setProdRemark,
    showLicenseDrawer, setShowLicenseDrawer,
    licType, setLicType,
    licHeading, setLicHeading,
    licNumber, setLicNumber,
    licProduct, setLicProduct,
    licValidUpto, setLicValidUpto,
    licIssueDate, setLicIssueDate,
    licStatus, setLicStatus,
    setLicensesMap,
    logActivity,
    showToast,
    showAddressDrawer, setShowAddressDrawer,
    handleAddAddress,
    addrType, setAddrType,
    addrLine, setAddrLine,
    addrArea, setAddrArea,
    addrCity, setAddrCity,
    addrPin, setAddrPin,
    addrState, setAddrState,
    addrPhone, setAddrPhone,
    addrEmail, setAddrEmail,
    selectedContactDetail, setSelectedContactDetail,
    selectedSubscriptionDetail, setSelectedSubscriptionDetail,
    licAttachmentName, setLicAttachmentName,
    styles
  } = props;

  return (
    <>
      {/* 2. Add Contact Drawer */}
      {showContactDrawer && selectedOrg && (
        <div style={styles.drawerOverlay} onClick={() => setShowContactDrawer(false)}>
          <div style={drawerStyles.drawerContentMaxWidth600} onClick={e => e.stopPropagation()}>
            <div style={styles.drawerHeader}>
              <h2 style={styles.drawerTitle}>Add Contact</h2>
              <button onClick={() => setShowContactDrawer(false)} style={styles.drawerCloseBtn}>×</button>
            </div>
            
            <form onSubmit={handleAddContactMapping} style={styles.formScrollBody}>
              
              <h4 style={styles.sidebarSectionTitle}>Basic Info</h4>
              <div style={styles.formGrid}>
                
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Salutation</label>
                  <Select
                    value={conSalutation}
                    onChange={val => setConSalutation(val)}
                    options={[
                      { value: 'Mr.', label: 'Mr.' },
                      { value: 'Mrs.', label: 'Mrs.' },
                      { value: 'Ms.', label: 'Ms.' },
                      { value: 'Dr.', label: 'Dr.' }
                    ]}
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Full Name *</label>
                  <input type="text" style={styles.formInput} required value={conFullName} onChange={e => setConFullName(e.target.value)} />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Parent Contact</label>
                  <input type="text" style={styles.formInput} value={conParent} onChange={e => setConParent(e.target.value)} />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Profession</label>
                  <input type="text" style={styles.formInput} value={conProfession} onChange={e => setConProfession(e.target.value)} />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>PIN Code</label>
                  <input type="text" style={styles.formInput} maxLength={6} value={conPin} onChange={e => setConPin(e.target.value)} />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Contact Group</label>
                  <input type="text" style={styles.formInput} value={conGroup} onChange={e => setConGroup(e.target.value)} />
                </div>

                <div style={drawerStyles.formGroupSpan2}>
                  <label style={styles.formLabel}>Address</label>
                  <input type="text" style={styles.formInput} value={conAddr} onChange={e => setConAddr(e.target.value)} />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Contact Type</label>
                  <Select
                    value={conType}
                    onChange={val => setConType(val as any)}
                    options={[
                      { value: 'Mobile', label: 'Mobile' },
                      { value: 'Phone', label: 'Phone' },
                      { value: 'Email', label: 'Email' }
                    ]}
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Religion</label>
                  <input type="text" style={styles.formInput} value={conReligion} onChange={e => setConReligion(e.target.value)} />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Gender</label>
                  <Select
                    value={conGender}
                    onChange={val => setConGender(val)}
                    options={[
                      { value: 'Male', label: 'Male' },
                      { value: 'Female', label: 'Female' },
                      { value: 'Other', label: 'Other' }
                    ]}
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Mobile No *</label>
                  <input type="tel" style={styles.formInput} required value={conMobile} onChange={e => setConMobile(e.target.value)} />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Secondary Phone</label>
                  <input type="tel" style={styles.formInput} value={conSecPhone} onChange={e => setConSecPhone(e.target.value)} />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Office Phone</label>
                  <input type="tel" style={styles.formInput} value={conOffPhone} onChange={e => setConOffPhone(e.target.value)} />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Primary Email</label>
                  <input type="email" style={styles.formInput} value={conEmail} onChange={e => setConEmail(e.target.value)} />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Secondary Email</label>
                  <input type="email" style={styles.formInput} value={conSecEmail} onChange={e => setConSecEmail(e.target.value)} />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>DOB</label>
                  <input type="date" style={styles.formInput} value={conDOB} onChange={e => setConDOB(e.target.value)} />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Annivarsary</label>
                  <input type="date" style={styles.formInput} value={conAnniversary} onChange={e => setConAnniversary(e.target.value)} />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Aadhar No</label>
                  <input type="text" style={styles.formInput} placeholder="12-digit number" value={conAadhar} onChange={e => setConAadhar(e.target.value)} />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Pan No</label>
                  <input type="text" style={styles.formInput} value={conPan} onChange={e => setConPan(e.target.value)} />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Point Balance</label>
                  <input type="number" style={styles.formInput} value={conPoints} onChange={e => setConPoints(Number(e.target.value))} />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Assign To</label>
                  <input type="text" style={styles.formInput} value={conAssignedTo} onChange={e => setConAssignedTo(e.target.value)} />
                </div>

              </div>

              <div style={drawerStyles.checkboxListCol}>
                <label style={drawerStyles.checkboxLabel}>
                  <input type="checkbox" checked={conOptOutWA} onChange={e => setConOptOutWA(e.target.checked)} /> Opt out WhatsApp Notification
                </label>
                <label style={drawerStyles.checkboxLabel}>
                  <input type="checkbox" checked={conOptOutEmail} onChange={e => setConOptOutEmail(e.target.checked)} /> Opt out Primary Email Notification
                </label>
                <label style={drawerStyles.checkboxLabel}>
                  <input type="checkbox" checked={conOptOutSecEmail} onChange={e => setConOptOutSecEmail(e.target.checked)} /> Opt out Secondary Email Notification
                </label>
              </div>

              {/* Organization Info mapping */}
              <div style={drawerStyles.sectionDividerTop}>
                <h4 style={styles.sidebarSectionTitle}>Organization Info</h4>
                
                <div style={styles.formGrid}>
                  <div style={styles.formGroup}>
                    <label style={styles.formLabel}>Organization ID</label>
                    <input type="text" style={drawerStyles.readOnlyInput} readOnly value={selectedOrg.code} />
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.formLabel}>Organization Name</label>
                    <input type="text" style={drawerStyles.readOnlyInput} readOnly value={selectedOrg.name} />
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.formLabel}>Designation</label>
                    <input type="text" style={styles.formInput} value={conMapDesignation} onChange={e => setConMapDesignation(e.target.value)} />
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.formLabel}>Department</label>
                    <input type="text" style={styles.formInput} value={conMapDept} onChange={e => setConMapDept(e.target.value)} />
                  </div>
                  <div style={drawerStyles.formGroupSpan2}>
                    <label style={drawerStyles.checkboxLabel}>
                      <input type="checkbox" checked={conMapPOC} onChange={e => setConMapPOC(e.target.checked)} /> Point of Contact (Yes/No)
                    </label>
                  </div>
                </div>
              </div>

              <div style={styles.drawerFooter}>
                <button type="submit" style={styles.submitBtn}>Save</button>
                <button type="button" onClick={() => setShowContactDrawer(false)} style={styles.cancelBtn}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. Add License Drawer */}
      {showLicenseDrawer && selectedOrg && (
        <div style={styles.drawerOverlay} onClick={() => setShowLicenseDrawer(false)}>
          <div style={styles.drawerContent} onClick={e => e.stopPropagation()}>
            <div style={styles.drawerHeader}>
              <h2 style={styles.drawerTitle}>Add License Key</h2>
              <button onClick={() => setShowLicenseDrawer(false)} style={styles.drawerCloseBtn}>×</button>
            </div>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              const newLic = {
                id: `l_${selectedOrg.id}_${licNumber || Date.now()}`,
                orgId: selectedOrg.id,
                licenseType: licType,
                licenseHeading: licHeading,
                licenseNumber: licNumber || 'LIC-' + selectedOrg.code + '-' + Date.now().toString().slice(-4),
                assignedProduct: licProduct,
                validUpto: licValidUpto || new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0],
                issueDate: licIssueDate,
                status: licStatus,
                attachmentName: licAttachmentName || undefined
              };
              setLicensesMap((prev: any) => ({ ...prev, [selectedOrg.id]: [...(prev[selectedOrg.id] || []), newLic] }));
              logActivity(selectedOrg.id, 'License Renewed', `Created license number: ${newLic.licenseNumber}`);
              showToast('License key registered successfully', 'success');
              setLicAttachmentName('');
              setShowLicenseDrawer(false);
            }} style={styles.formScrollBody}>
              
              <div style={drawerStyles.colGap1}>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Organization Name</label>
                  <input type="text" style={drawerStyles.readOnlyInput} readOnly value={selectedOrg.name} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>License Type</label>
                  <input type="text" style={styles.formInput} value={licType} onChange={e => setLicType(e.target.value)} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>License Heading</label>
                  <input type="text" style={styles.formInput} value={licHeading} onChange={e => setLicHeading(e.target.value)} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>License No.</label>
                  <input type="text" style={styles.formInput} placeholder="Auto generates if blank..." value={licNumber} onChange={e => setLicNumber(e.target.value)} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Assigned Product</label>
                  <input type="text" style={styles.formInput} value={licProduct} onChange={e => setLicProduct(e.target.value)} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Issue Date</label>
                  <input type="date" style={styles.formInput} value={licIssueDate} onChange={e => setLicIssueDate(e.target.value)} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Valid Upto</label>
                  <input type="date" style={styles.formInput} value={licValidUpto} onChange={e => setLicValidUpto(e.target.value)} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Status</label>
                  <Select
                    value={licStatus}
                    onChange={val => setLicStatus(val as any)}
                    options={[
                      { value: 'Active', label: 'Active' },
                      { value: 'Expired', label: 'Expired' },
                      { value: 'Suspended', label: 'Suspended' }
                    ]}
                  />
                </div>
                <div style={styles.formGroup}>
                   <label style={styles.formLabel}>Attachment</label>
                   <div style={drawerStyles.colGap05}>
                     <input
                       type="file"
                       style={styles.formInput}
                       onChange={(e) => {
                         if (e.target.files && e.target.files[0]) {
                           setLicAttachmentName(e.target.files[0].name);
                         }
                       }}
                     />
                     {licAttachmentName && (
                       <span style={drawerStyles.successBadge}>
                         <Check size={12} /> Selected: {licAttachmentName}
                       </span>
                     )}
                   </div>
                 </div>
              </div>

              <div style={styles.drawerFooter}>
                <button type="submit" style={styles.submitBtn}>Issue License</button>
                <button type="button" onClick={() => setShowLicenseDrawer(false)} style={styles.cancelBtn}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. Add Address Drawer */}
      {showAddressDrawer && selectedOrg && (
        <div style={styles.drawerOverlay} onClick={() => setShowAddressDrawer(false)}>
          <div style={styles.drawerContent} onClick={e => e.stopPropagation()}>
            <div style={styles.drawerHeader}>
              <h2 style={styles.drawerTitle}>Add Address</h2>
              <button onClick={() => setShowAddressDrawer(false)} style={styles.drawerCloseBtn}>×</button>
            </div>
            
            <form onSubmit={handleAddAddress} style={styles.formScrollBody}>
              <div style={drawerStyles.colGap1}>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Address Type</label>
                  <Select
                    value={addrType}
                    onChange={val => setAddrType(val as any)}
                    options={[
                      { value: 'Billing', label: 'Billing Address' },
                      { value: 'Shipping', label: 'Shipping Address' },
                      { value: 'Primary', label: 'Primary Address' }
                    ]}
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Address *</label>
                  <input type="text" style={styles.formInput} required value={addrLine} onChange={e => setAddrLine(e.target.value)} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Area</label>
                  <input type="text" style={styles.formInput} value={addrArea} onChange={e => setAddrArea(e.target.value)} />
                </div>
                <div style={drawerStyles.flexGap1}>
                  <div style={drawerStyles.formGroupFlex1}>
                    <label style={styles.formLabel}>City/Place *</label>
                    <input type="text" style={styles.formInput} required value={addrCity} onChange={e => setAddrCity(e.target.value)} />
                  </div>
                  <div style={drawerStyles.formGroupFlex1}>
                    <label style={styles.formLabel}>PIN Code *</label>
                    <input type="text" style={styles.formInput} maxLength={6} required value={addrPin} onChange={e => setAddrPin(e.target.value)} />
                  </div>
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>State *</label>
                  <input type="text" style={styles.formInput} required value={addrState} onChange={e => setAddrState(e.target.value)} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Phone No</label>
                  <input type="tel" style={styles.formInput} value={addrPhone} onChange={e => setAddrPhone(e.target.value)} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>E-Mail ID</label>
                  <input type="email" style={styles.formInput} value={addrEmail} onChange={e => setAddrEmail(e.target.value)} />
                </div>
              </div>
              
              <div style={styles.drawerFooter}>
                <button type="submit" style={styles.submitBtn}>Save Address</button>
                <button type="button" onClick={() => setShowAddressDrawer(false)} style={styles.cancelBtn}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. Contact Overview Drawer */}
      {selectedContactDetail && (
        <div style={styles.drawerOverlay} onClick={() => setSelectedContactDetail(null)}>
          <div style={drawerStyles.drawerContentMaxWidth520} onClick={e => e.stopPropagation()}>
            <div style={styles.drawerHeader}>
              <h2 style={styles.drawerTitle}>Contact Detail Card</h2>
              <button onClick={() => setSelectedContactDetail(null)} style={styles.drawerCloseBtn}>×</button>
            </div>
            
            <div style={styles.formScrollBody}>
              <div style={drawerStyles.profileHeaderBox}>
                <div style={drawerStyles.avatarCircle}>
                  {selectedContactDetail.fullName.slice(0,2).toUpperCase()}
                </div>
                <h3 style={drawerStyles.profileTitle}>{selectedContactDetail.salutation} {selectedContactDetail.fullName}</h3>
                <span style={drawerStyles.profileSubtitle}>{selectedContactDetail.designation} ({selectedContactDetail.profession})</span>
              </div>

              <h4 style={styles.sidebarSectionTitle}>Contact Details (Outlook)</h4>
              <div style={drawerStyles.colGap06Mb15}>
                <div style={styles.sidebarFieldRow}><span style={styles.sidebarLabel}>Type</span><span style={styles.sidebarValue}>{selectedContactDetail.contactType}</span></div>
                <div style={styles.sidebarFieldRow}><span style={styles.sidebarLabel}>Mobile Number</span><span style={drawerStyles.sidebarValueBold}>{selectedContactDetail.mobileNo}</span></div>
                <div style={styles.sidebarFieldRow}><span style={styles.sidebarLabel}>Secondary Phone</span><span style={styles.sidebarValue}>{selectedContactDetail.secondaryPhone || 'N/A'}</span></div>
                <div style={styles.sidebarFieldRow}><span style={styles.sidebarLabel}>Office Phone</span><span style={styles.sidebarValue}>{selectedContactDetail.officePhone || 'N/A'}</span></div>
                <div style={styles.sidebarFieldRow}><span style={styles.sidebarLabel}>Email</span><span style={styles.sidebarValue}>{selectedContactDetail.primaryEmail || 'N/A'}</span></div>
                <div style={styles.sidebarFieldRow}><span style={styles.sidebarLabel}>Secondary Email</span><span style={styles.sidebarValue}>{selectedContactDetail.secondaryEmail || 'N/A'}</span></div>
                <div style={styles.sidebarFieldRow}><span style={styles.sidebarLabel}>Aadhar No</span><span style={styles.sidebarValue}>{selectedContactDetail.aadharNo || 'N/A'}</span></div>
                <div style={styles.sidebarFieldRow}><span style={styles.sidebarLabel}>PAN No</span><span style={styles.sidebarValue}>{selectedContactDetail.panNo || 'N/A'}</span></div>
                <div style={styles.sidebarFieldRow}><span style={styles.sidebarLabel}>DOB</span><span style={styles.sidebarValue}>{selectedContactDetail.dob || 'N/A'}</span></div>
                <div style={styles.sidebarFieldRow}><span style={styles.sidebarLabel}>Anniversary</span><span style={styles.sidebarValue}>{selectedContactDetail.anniversary || 'N/A'}</span></div>
                <div style={styles.sidebarFieldRow}><span style={drawerStyles.sidebarValueGreen}>{selectedContactDetail.pointBalance} Pts</span></div>
              </div>

              <h4 style={styles.sidebarSectionTitle}>Organization Mapping Info</h4>
              <div style={drawerStyles.colGap06Mb15}>
                <div style={styles.sidebarFieldRow}><span style={styles.sidebarLabel}>Org ID</span><span style={styles.sidebarValue}>{selectedOrg.code}</span></div>
                <div style={styles.sidebarFieldRow}><span style={styles.sidebarLabel}>Org Name</span><span style={styles.sidebarValue}>{selectedOrg.name}</span></div>
                <div style={styles.sidebarFieldRow}><span style={styles.sidebarLabel}>Department</span><span style={styles.sidebarValue}>{selectedContactDetail.department}</span></div>
                <div style={styles.sidebarFieldRow}><span style={styles.sidebarLabel}>Point of Contact</span><span style={styles.sidebarValue}>{selectedContactDetail.pointOfContact ? 'Yes' : 'No'}</span></div>
              </div>

              <div style={styles.drawerFooter}>
                <button onClick={() => setSelectedContactDetail(null)} style={styles.submitBtn}>Close Details</button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* 7. Product Subscription Timeline Drawer */}
      {selectedSubscriptionDetail && (
        <div style={styles.drawerOverlay} onClick={() => setSelectedSubscriptionDetail(null)}>
          <div style={styles.drawerContent} onClick={e => e.stopPropagation()}>
            <div style={styles.drawerHeader}>
              <h2 style={styles.drawerTitle}>Subscription details Timeline</h2>
              <button onClick={() => setSelectedSubscriptionDetail(null)} style={styles.drawerCloseBtn}>×</button>
            </div>
            <div style={styles.formScrollBody}>
              
              <div style={{ paddingBottom: '1rem', borderBottom: '1px solid #f1f5f9', marginBottom: '1rem' }}>
                <h3 style={{ margin: 0, color: '#0f172a' }}>{selectedSubscriptionDetail.productName}</h3>
                <span style={{ fontSize: '0.85rem', color: '#4f46e5', fontWeight: 700 }}>Brand: {selectedSubscriptionDetail.brand}</span>
              </div>

              <h4 style={styles.sidebarSectionTitle}>Operational Details</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1.5rem' }}>
                <div style={styles.sidebarFieldRow}><span style={styles.sidebarLabel}>Customer ID</span><span style={styles.sidebarValue}>{selectedSubscriptionDetail.customerId}</span></div>
                <div style={styles.sidebarFieldRow}><span style={styles.sidebarLabel}>Service Provider</span><span style={styles.sidebarValue}>{selectedSubscriptionDetail.serviceProvider}</span></div>
                <div style={styles.sidebarFieldRow}><span style={styles.sidebarLabel}>Competitor</span><span style={styles.sidebarValue}>{selectedSubscriptionDetail.competitor || 'None'}</span></div>
                <div style={styles.sidebarFieldRow}><span style={styles.sidebarLabel}>Total Quantity</span><span style={styles.sidebarValue}>{selectedSubscriptionDetail.totalQuantity} Units</span></div>
                <div style={styles.sidebarFieldRow}><span style={styles.sidebarLabel}>Active Quantity</span><span style={styles.sidebarValue}>{selectedSubscriptionDetail.activeQuantity} Units</span></div>
                <div style={styles.sidebarFieldRow}><span style={styles.sidebarLabel}>Status</span><span style={styles.sidebarValue}>{selectedSubscriptionDetail.status}</span></div>
              </div>

              <h4 style={styles.sidebarSectionTitle}>Subscription Dates</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1.5rem' }}>
                <div style={styles.sidebarFieldRow}><span style={styles.sidebarLabel}>Activation Date</span><span style={styles.sidebarValue}>{selectedSubscriptionDetail.activationDate}</span></div>
                <div style={styles.sidebarFieldRow}><span style={styles.sidebarLabel}>Valid Upto</span><span style={{ ...styles.sidebarValue, color: '#ef4444' }}>{selectedSubscriptionDetail.validUpto}</span></div>
              </div>

              <h4 style={styles.sidebarSectionTitle}>Remarks</h4>
              <p style={{ fontSize: '0.85rem', color: '#475569', backgroundColor: '#f8fafc', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                {selectedSubscriptionDetail.remark || 'No custom remarks provided.'}
              </p>

              <div style={styles.drawerFooter}>
                <button onClick={() => setSelectedSubscriptionDetail(null)} style={styles.submitBtn}>Close Overview</button>
              </div>

            </div>
          </div>
        </div>
      )}
      {masterCreateConfig?.isOpen && (
        <>
          <div
            style={drawerStyles.modalOverlay}
            onClick={() => setMasterCreateConfig(null)}
          />
          <div
            style={drawerStyles.modalContent}
          >
            <div style={drawerStyles.modalHeader}>
              <div>
                <h3 style={drawerStyles.modalTitle}>New {masterCreateConfig.label}</h3>
                <span style={drawerStyles.modalSubtitle}>Configure master on the fly</span>
              </div>
              <button onClick={() => setMasterCreateConfig(null)} style={drawerStyles.closeBtn}>&times;</button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!masterCreateConfig.name.trim() || !masterCreateConfig.code.trim()) return;
                if (masterCodeExists) {
                  return;
                }
                const payload: any = {
                  code: masterCreateConfig.code,
                  name: masterCreateConfig.name,
                  description: masterCreateConfig.description,
                  sort_order: masterCreateConfig.sort_order,
                  status: masterCreateConfig.status
                };
                if (masterCreateConfig.type === 'document-types' || masterCreateConfig.type === 'address-types') {
                  payload.owner_entity = 'ORGANISATION';
                }
                const newId = await handleCreateMaster(masterCreateConfig.type, payload);
                if (newId) {
                  masterCreateConfig.onSuccess(newId);
                }
                setMasterCreateConfig(null);
              }}
              style={drawerStyles.modalBody}
            >
              <div>
                <label style={drawerStyles.fieldLabel}>Code *</label>
                <Input value={masterCreateConfig.code} onChange={e => setMasterCreateConfig({ ...masterCreateConfig, code: e.target.value })} required />
                {isMasterValidatingCode && <span style={drawerStyles.validatingText}>Checking...</span>}
                {!isMasterValidatingCode && hasMasterValidatedCode && masterCodeExists && <span style={drawerStyles.errorText}>Code in use</span>}
              </div>
              <div>
                <label style={drawerStyles.fieldLabel}>Name *</label>
                <Input value={masterCreateConfig.name} onChange={e => setMasterCreateConfig({ ...masterCreateConfig, name: e.target.value })} required />
              </div>
              <div>
                <label style={drawerStyles.fieldLabel}>Description</label>
                <Input value={masterCreateConfig.description} onChange={e => setMasterCreateConfig({ ...masterCreateConfig, description: e.target.value })} />
              </div>
              <div style={drawerStyles.modalFooter}>
                <Button variant="danger" onClick={() => setMasterCreateConfig(null)} type="button">Cancel</Button>
                <Button variant="primary" type="submit" disabled={masterCodeExists || !masterCreateConfig.name.trim()}>Save</Button>
              </div>
            </form>
          </div>
        </>
      )}
    </>
  );
};
