import React from 'react';
import { Select } from '@geeksman/core-ui';
import { DesignationSelect } from '../contacts/common/DesignationSelect';
import { drawerStyles } from './OrganisationListDrawers.styles';
import type { OrganisationContactDrawerProps } from './OrganisationContactDrawer.types';

export const OrganisationContactDrawerDesktop: React.FC<OrganisationContactDrawerProps> = (props) => {
  const {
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
    selectedContactDetail, setSelectedContactDetail,
    styles,
  } = props;

  return (
    <>
      {showContactDrawer && selectedOrg && (
        <div style={styles.drawerOverlay} onClick={() => setShowContactDrawer(false)}>
          <div style={drawerStyles.drawerContentMaxWidth600} onClick={(e) => e.stopPropagation()}>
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
                    onChange={(val) => setConSalutation(val)}
                    options={[
                      { value: 'Mr.', label: 'Mr.' },
                      { value: 'Mrs.', label: 'Mrs.' },
                      { value: 'Ms.', label: 'Ms.' },
                      { value: 'Dr.', label: 'Dr.' },
                    ]}
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Full Name *</label>
                  <input type="text" style={styles.formInput} required value={conFullName} onChange={(e) => setConFullName(e.target.value)} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Parent Contact</label>
                  <input type="text" style={styles.formInput} value={conParent} onChange={(e) => setConParent(e.target.value)} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Profession</label>
                  <input type="text" style={styles.formInput} value={conProfession} onChange={(e) => setConProfession(e.target.value)} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>PIN Code</label>
                  <input type="text" style={styles.formInput} maxLength={6} value={conPin} onChange={(e) => setConPin(e.target.value)} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Contact Group</label>
                  <input type="text" style={styles.formInput} value={conGroup} onChange={(e) => setConGroup(e.target.value)} />
                </div>
                <div style={drawerStyles.formGroupSpan2}>
                  <label style={styles.formLabel}>Address</label>
                  <input type="text" style={styles.formInput} value={conAddr} onChange={(e) => setConAddr(e.target.value)} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Contact Type</label>
                  <Select
                    value={conType}
                    onChange={(val) => setConType(val as any)}
                    options={[
                      { value: 'Mobile', label: 'Mobile' },
                      { value: 'Phone', label: 'Phone' },
                      { value: 'Email', label: 'Email' },
                    ]}
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Religion</label>
                  <input type="text" style={styles.formInput} value={conReligion} onChange={(e) => setConReligion(e.target.value)} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Gender</label>
                  <Select
                    value={conGender}
                    onChange={(val) => setConGender(val)}
                    options={[
                      { value: 'Male', label: 'Male' },
                      { value: 'Female', label: 'Female' },
                      { value: 'Other', label: 'Other' },
                    ]}
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Mobile No *</label>
                  <input type="tel" style={styles.formInput} required value={conMobile} onChange={(e) => setConMobile(e.target.value)} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Secondary Phone</label>
                  <input type="tel" style={styles.formInput} value={conSecPhone} onChange={(e) => setConSecPhone(e.target.value)} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Office Phone</label>
                  <input type="tel" style={styles.formInput} value={conOffPhone} onChange={(e) => setConOffPhone(e.target.value)} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Primary Email</label>
                  <input type="email" style={styles.formInput} value={conEmail} onChange={(e) => setConEmail(e.target.value)} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Secondary Email</label>
                  <input type="email" style={styles.formInput} value={conSecEmail} onChange={(e) => setConSecEmail(e.target.value)} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>DOB</label>
                  <input type="date" style={styles.formInput} value={conDOB} onChange={(e) => setConDOB(e.target.value)} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Annivarsary</label>
                  <input type="date" style={styles.formInput} value={conAnniversary} onChange={(e) => setConAnniversary(e.target.value)} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Aadhar No</label>
                  <input type="text" style={styles.formInput} placeholder="12-digit number" value={conAadhar} onChange={(e) => setConAadhar(e.target.value)} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Pan No</label>
                  <input type="text" style={styles.formInput} value={conPan} onChange={(e) => setConPan(e.target.value)} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Point Balance</label>
                  <input type="number" style={styles.formInput} value={conPoints} onChange={(e) => setConPoints(Number(e.target.value))} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Assign To</label>
                  <input type="text" style={styles.formInput} value={conAssignedTo} onChange={(e) => setConAssignedTo(e.target.value)} />
                </div>
              </div>

              <div style={drawerStyles.checkboxListCol}>
                <label style={drawerStyles.checkboxLabel}>
                  <input type="checkbox" checked={conOptOutWA} onChange={(e) => setConOptOutWA(e.target.checked)} /> Opt out WhatsApp Notification
                </label>
                <label style={drawerStyles.checkboxLabel}>
                  <input type="checkbox" checked={conOptOutEmail} onChange={(e) => setConOptOutEmail(e.target.checked)} /> Opt out Primary Email Notification
                </label>
                <label style={drawerStyles.checkboxLabel}>
                  <input type="checkbox" checked={conOptOutSecEmail} onChange={(e) => setConOptOutSecEmail(e.target.checked)} /> Opt out Secondary Email Notification
                </label>
              </div>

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
                    <label style={styles.formLabel}>Designation *</label>
                    <DesignationSelect value={conMapDesignation} onChange={setConMapDesignation} placeholder="Select Designation *" />
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.formLabel}>Department</label>
                    <input type="text" style={styles.formInput} value={conMapDept} onChange={(e) => setConMapDept(e.target.value)} />
                  </div>
                  <div style={drawerStyles.formGroupSpan2}>
                    <label style={drawerStyles.checkboxLabel}>
                      <input type="checkbox" checked={conMapPOC} onChange={(e) => setConMapPOC(e.target.checked)} /> Point of Contact (Yes/No)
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

      {selectedContactDetail && (
        <div style={styles.drawerOverlay} onClick={() => setSelectedContactDetail(null)}>
          <div style={drawerStyles.drawerContentMaxWidth520} onClick={(e) => e.stopPropagation()}>
            <div style={styles.drawerHeader}>
              <h2 style={styles.drawerTitle}>Contact Detail Card</h2>
              <button onClick={() => setSelectedContactDetail(null)} style={styles.drawerCloseBtn}>×</button>
            </div>
            <div style={styles.formScrollBody}>
              <div style={drawerStyles.profileHeaderBox}>
                <div style={drawerStyles.avatarCircle}>
                  {selectedContactDetail.fullName.slice(0, 2).toUpperCase()}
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
                <div style={styles.sidebarFieldRow}><span style={styles.sidebarLabel}>Org ID</span><span style={styles.sidebarValue}>{selectedOrg?.code}</span></div>
                <div style={styles.sidebarFieldRow}><span style={styles.sidebarLabel}>Org Name</span><span style={styles.sidebarValue}>{selectedOrg?.name}</span></div>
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
    </>
  );
};
