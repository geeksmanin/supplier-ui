import React from 'react';
import { Select, Input, Button } from '@geeksman/core-ui';
import { Check } from 'lucide-react';
import { drawerStyles } from './OrganisationListDrawers.styles';
import { ShimmerBar } from '../common/ShimmerSkeleton';
import type { OrganisationListDrawersViewProps } from './OrganisationListDrawers.types';

export const OrganisationMetaDrawers: React.FC<OrganisationListDrawersViewProps> = (props) => {
  const {
    selectedOrg,
    showLicenseDrawer, setShowLicenseDrawer,
    licType, setLicType,
    licHeading, setLicHeading,
    licNumber, setLicNumber,
    licProduct, setLicProduct,
    licValidUpto, setLicValidUpto,
    licIssueDate, setLicIssueDate,
    licStatus, setLicStatus,
    licAttachmentName, setLicAttachmentName,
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
    selectedSubscriptionDetail, setSelectedSubscriptionDetail,
    masterCreateConfig, setMasterCreateConfig,
    masterCodeExists, isMasterValidatingCode, hasMasterValidatedCode,
    handleIssueLicenseSubmit,
    handleMasterCreateSubmit,
    styles,
  } = props;

  return (
    <>
      {showLicenseDrawer && selectedOrg && (
        <div style={styles.drawerOverlay} onClick={() => setShowLicenseDrawer(false)}>
          <div style={styles.drawerContent} onClick={(e) => e.stopPropagation()}>
            <div style={styles.drawerHeader}>
              <h2 style={styles.drawerTitle}>Add License Key</h2>
              <button onClick={() => setShowLicenseDrawer(false)} style={styles.drawerCloseBtn}>×</button>
            </div>
            <form onSubmit={handleIssueLicenseSubmit} style={styles.formScrollBody}>
              <div style={drawerStyles.colGap1}>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Organization Name</label>
                  <input type="text" style={drawerStyles.readOnlyInput} readOnly value={selectedOrg.name} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>License Type</label>
                  <input type="text" style={styles.formInput} value={licType} onChange={(e) => setLicType(e.target.value)} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>License Heading</label>
                  <input type="text" style={styles.formInput} value={licHeading} onChange={(e) => setLicHeading(e.target.value)} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>License No.</label>
                  <input type="text" style={styles.formInput} placeholder="Auto generates if blank..." value={licNumber} onChange={(e) => setLicNumber(e.target.value)} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Assigned Product</label>
                  <input type="text" style={styles.formInput} value={licProduct} onChange={(e) => setLicProduct(e.target.value)} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Issue Date</label>
                  <input type="date" style={styles.formInput} value={licIssueDate} onChange={(e) => setLicIssueDate(e.target.value)} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Valid Upto</label>
                  <input type="date" style={styles.formInput} value={licValidUpto} onChange={(e) => setLicValidUpto(e.target.value)} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Status</label>
                  <Select
                    value={licStatus}
                    onChange={(val) => setLicStatus(val as any)}
                    options={[
                      { value: 'Active', label: 'Active' },
                      { value: 'Expired', label: 'Expired' },
                      { value: 'Suspended', label: 'Suspended' },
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

      {showAddressDrawer && selectedOrg && (
        <div style={styles.drawerOverlay} onClick={() => setShowAddressDrawer(false)}>
          <div style={styles.drawerContent} onClick={(e) => e.stopPropagation()}>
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
                    onChange={(val) => setAddrType(val as any)}
                    options={[
                      { value: 'Billing', label: 'Billing Address' },
                      { value: 'Shipping', label: 'Shipping Address' },
                      { value: 'Primary', label: 'Primary Address' },
                    ]}
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Address *</label>
                  <input type="text" style={styles.formInput} required value={addrLine} onChange={(e) => setAddrLine(e.target.value)} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Area</label>
                  <input type="text" style={styles.formInput} value={addrArea} onChange={(e) => setAddrArea(e.target.value)} />
                </div>
                <div style={drawerStyles.flexGap1}>
                  <div style={drawerStyles.formGroupFlex1}>
                    <label style={styles.formLabel}>City/Place *</label>
                    <input type="text" style={styles.formInput} required value={addrCity} onChange={(e) => setAddrCity(e.target.value)} />
                  </div>
                  <div style={drawerStyles.formGroupFlex1}>
                    <label style={styles.formLabel}>PIN Code *</label>
                    <input type="text" style={styles.formInput} maxLength={6} required value={addrPin} onChange={(e) => setAddrPin(e.target.value)} />
                  </div>
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>State *</label>
                  <input type="text" style={styles.formInput} required value={addrState} onChange={(e) => setAddrState(e.target.value)} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Phone No</label>
                  <input type="tel" style={styles.formInput} value={addrPhone} onChange={(e) => setAddrPhone(e.target.value)} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>E-Mail ID</label>
                  <input type="email" style={styles.formInput} value={addrEmail} onChange={(e) => setAddrEmail(e.target.value)} />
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

      {selectedSubscriptionDetail && (
        <div style={styles.drawerOverlay} onClick={() => setSelectedSubscriptionDetail(null)}>
          <div style={styles.drawerContent} onClick={(e) => e.stopPropagation()}>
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
          <div style={drawerStyles.modalOverlay} onClick={() => setMasterCreateConfig(null)} />
          <div style={drawerStyles.modalContent}>
            <div style={drawerStyles.modalHeader}>
              <div>
                <h3 style={drawerStyles.modalTitle}>New {masterCreateConfig.label}</h3>
                <span style={drawerStyles.modalSubtitle}>Configure master on the fly</span>
              </div>
              <button onClick={() => setMasterCreateConfig(null)} style={drawerStyles.closeBtn}>&times;</button>
            </div>
            <form onSubmit={handleMasterCreateSubmit} style={drawerStyles.modalBody}>
              <div>
                <label style={drawerStyles.fieldLabel}>Code *</label>
                <Input value={masterCreateConfig.code} onChange={(e) => setMasterCreateConfig({ ...masterCreateConfig, code: e.target.value })} required />
                {isMasterValidatingCode && <ShimmerBar width={56} height={10} style={{ marginTop: 4 }} />}
                {!isMasterValidatingCode && hasMasterValidatedCode && masterCodeExists && <span style={drawerStyles.errorText}>Code in use</span>}
              </div>
              <div>
                <label style={drawerStyles.fieldLabel}>Name *</label>
                <Input value={masterCreateConfig.name} onChange={(e) => setMasterCreateConfig({ ...masterCreateConfig, name: e.target.value })} required />
              </div>
              <div>
                <label style={drawerStyles.fieldLabel}>Description</label>
                <Input value={masterCreateConfig.description} onChange={(e) => setMasterCreateConfig({ ...masterCreateConfig, description: e.target.value })} />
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
