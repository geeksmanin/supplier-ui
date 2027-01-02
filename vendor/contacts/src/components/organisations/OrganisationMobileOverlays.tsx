import React from 'react';
import { createPortal } from 'react-dom';
import { Filter, X } from 'lucide-react';
import { Select } from '@geeksman/core-ui';
import { DesignationSelect } from '../contacts/common/DesignationSelect';
import { styles } from './OrganisationList.mobile.styles';

export interface OrganisationMobileOverlaysProps {
  showFilterDrawer: boolean;
  setShowFilterDrawer: (v: boolean) => void;
  activeBranch: string;
  availableBranches: any[];
  isMultiBranch: boolean;
  columnFilters: any;
  setColumnFilters: (v: any) => void;
  organisationGroupId: string;
  setOrganisationGroupId: (v: string) => void;
  groups: any[];
  industryId: string;
  setIndustryId: (v: string) => void;
  industries: any[];
  orgCategory: string;
  setOrgCategory: (v: string) => void;
  categories: any[];
  setBusinessCategoryId: (v: string) => void;
  setOrgType: (v: string) => void;
  showContactDrawer: boolean;
  setShowContactDrawer: (v: boolean) => void;
  handleAddContactMapping: (e: React.FormEvent) => void;
  conSalutation: string;
  setConSalutation: (v: string) => void;
  conFullName: string;
  setConFullName: (v: string) => void;
  conMobile: string;
  setConMobile: (v: string) => void;
  conEmail: string;
  setConEmail: (v: string) => void;
  conMapDesignation: string;
  setConMapDesignation: (v: string) => void;
  conMapDept: string;
  setConMapDept: (v: string) => void;
  showLicenseDrawer: boolean;
  setShowLicenseDrawer: (v: boolean) => void;
  handleCreateLicense: (e: React.FormEvent) => void;
  licHeading: string;
  setLicHeading: (v: string) => void;
  licNumber: string;
  setLicNumber: (v: string) => void;
  licProduct: string;
  setLicProduct: (v: string) => void;
  showAddressDrawer: boolean;
  setShowAddressDrawer: (v: boolean) => void;
  handleAddAddress: (e: React.FormEvent) => void;
  addrType: string;
  setAddrType: (v: any) => void;
  addrLine: string;
  setAddrLine: (v: string) => void;
  addrArea: string;
  setAddrArea: (v: string) => void;
  addrPin: string;
  setAddrPin: (v: string) => void;
}

export const OrganisationMobileOverlays: React.FC<OrganisationMobileOverlaysProps> = (props) => {
  const {
    showFilterDrawer, setShowFilterDrawer,
    activeBranch, availableBranches, isMultiBranch,
    columnFilters, setColumnFilters,
    organisationGroupId, setOrganisationGroupId, groups,
    industryId, setIndustryId, industries,
    orgCategory, setOrgCategory, categories,
    setBusinessCategoryId, setOrgType,
    showContactDrawer, setShowContactDrawer, handleAddContactMapping,
    conSalutation, setConSalutation, conFullName, setConFullName,
    conMobile, setConMobile, conEmail, setConEmail,
    conMapDesignation, setConMapDesignation, conMapDept, setConMapDept,
    showLicenseDrawer, setShowLicenseDrawer, handleCreateLicense,
    licHeading, setLicHeading, licNumber, setLicNumber, licProduct, setLicProduct,
    showAddressDrawer, setShowAddressDrawer, handleAddAddress,
    addrType, setAddrType, addrLine, setAddrLine, addrArea, setAddrArea, addrPin, setAddrPin,
  } = props;

  return (
    <>
      {showFilterDrawer && createPortal(
        <>
          <div onClick={() => setShowFilterDrawer(false)} style={styles.drawerOverlay} />
          <div style={styles.filterDrawerSheet}>
            <div style={styles.filterDrawerHeader}>
              <div style={styles.filterDrawerTitleWrap}>
                <Filter size={18} color="#2563eb" />
                <h3 style={styles.filterDrawerTitle}>Filter Organisations</h3>
              </div>
              <button onClick={() => setShowFilterDrawer(false)} style={styles.filterDrawerCloseBtn}>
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
                      ...(availableBranches || []).map((b: any) => ({ value: b.code, label: `[${b.code}] ${b.name}` })),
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
                  options={[{ value: '', label: 'All Groups' }, ...groups.map(g => ({ value: g.id, label: g.name }))]}
                  placeholder="Select Group"
                />
              </div>

              <div>
                <label style={styles.filterFieldLabel}>Industry</label>
                <Select
                  value={industryId || ''}
                  onChange={(val) => setIndustryId(val as string)}
                  options={[{ value: '', label: 'All Industries' }, ...industries.map(i => ({ value: i.id, label: i.name }))]}
                  placeholder="Select Industry"
                />
              </div>

              <div>
                <label style={styles.filterFieldLabel}>Category</label>
                <Select
                  value={orgCategory || ''}
                  onChange={(val) => setOrgCategory(val as string)}
                  options={[{ value: '', label: 'All Categories' }, ...categories.map(c => ({ value: c.id, label: c.name }))]}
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
              <button type="button" onClick={() => setShowFilterDrawer(false)} style={styles.filterApplyBtn}>
                Apply Filters
              </button>
            </div>
          </div>
        </>,
        document.body
      )}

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
                options={[{ value: 'Mr.', label: 'Mr.' }, { value: 'Ms.', label: 'Ms.' }, { value: 'Dr.', label: 'Dr.' }]}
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
              <label style={styles.formLabel}>Designation *</label>
              <DesignationSelect value={conMapDesignation} onChange={setConMapDesignation} placeholder="Select Designation *" />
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
                options={[{ value: 'Billing', label: 'Billing' }, { value: 'Shipping', label: 'Shipping' }, { value: 'Primary', label: 'Primary' }]}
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
    </>
  );
};
