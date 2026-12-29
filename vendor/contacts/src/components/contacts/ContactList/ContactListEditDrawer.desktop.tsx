import React from 'react';
import { Button, Input, Select } from '@geeksman/core-ui';
import { Contact } from './contactListHelpers';
import { ContactListAddressesDocs } from './ContactListAddressesDocs';
import { ContactListRoleSection } from './ContactListRoleSection';
import { contactListStyles } from './ContactList.styles';

interface ContactListEditDrawerProps {
  showModal: boolean;
  setShowModal: (show: boolean) => void;
  role: 'CUSTOMER' | 'SUPPLIER' | 'VENDOR' | 'EMPLOYEE';
  label: string;
  selectedItem: Contact | null;
  formData: any;
  setFormData: (data: any) => void;
  codeExists: boolean;
  isValidatingCode: boolean;
  hasValidatedCode: boolean;
  isViewOnly: boolean;
  handleSubmit: (e: React.FormEvent) => void;
  documentTypes: any[];
  contactTypes: any[];
  triggerCreateMaster: (type: string, label: string, onSuccess: (newId: string) => void, initialName?: string) => void;
  isOrgDrawerOpen?: boolean;
  isMasterDrawerOpen?: boolean;
  onUploadPhoto: (file: File) => void;
  onUploadDocumentFile: (idx: number, file: File) => void;
  resolveDocumentUrl: (doc: any) => string;
  onSelectMasterContactType: (newId: string) => void;
  onSelectMasterDocType: (idx: number, newId: string) => void;
}

const getSingular = (val: string) => (val.toLowerCase().endsWith('s') ? val.slice(0, -1) : val);

export const ContactListEditDrawerDesktop: React.FC<ContactListEditDrawerProps> = ({
  showModal,
  setShowModal,
  role,
  label,
  selectedItem,
  formData,
  setFormData,
  codeExists,
  isValidatingCode,
  hasValidatedCode,
  isViewOnly,
  handleSubmit,
  documentTypes,
  contactTypes,
  triggerCreateMaster,
  isOrgDrawerOpen = false,
  isMasterDrawerOpen = false,
  onUploadPhoto,
  onUploadDocumentFile,
  resolveDocumentUrl,
  onSelectMasterContactType,
  onSelectMasterDocType,
}) => {
  if (!showModal) return null;

  const sidebarStyles: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    right: isOrgDrawerOpen ? '680px' : isMasterDrawerOpen ? '460px' : 0,
    width: '680px',
    height: '100vh',
    backgroundColor: 'var(--color-surface, white)',
    boxShadow: '-4px 0 15px rgba(0, 0, 0, 0.1)',
    zIndex: 10000,
    display: 'flex',
    flexDirection: 'column',
    borderLeft: '1px solid var(--color-border, lightgrey)',
    transition: 'right 0.25s cubic-bezier(0.25, 1, 0.5, 1)',
  };

  const backdropStyles: React.CSSProperties = {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    backdropFilter: 'blur(4px)',
    zIndex: 9999,
  };

  return (
    <>
      <div style={backdropStyles} onClick={() => setShowModal(false)} />
      <div style={sidebarStyles}>
        <div style={contactListStyles.sidebarHeader}>
          <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>
            {isViewOnly
              ? `View ${getSingular(label)}`
              : selectedItem
                ? `Edit ${getSingular(label)}`
                : `Add ${getSingular(label)}`}
          </h3>
          <button
            type="button"
            onClick={() => setShowModal(false)}
            style={contactListStyles.modalCloseBtn}
            aria-label="Close contact drawer"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
          <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem' }}>
            <div style={contactListStyles.sidebarFormCol}>
              <div style={contactListStyles.photoUploadWrap}>
                <div style={contactListStyles.photoCircleWrap}>
                  {formData.photo ? (
                    <img src={formData.photo} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <span style={{ fontSize: '1.2rem' }}>Photo</span>
                  )}
                </div>
                <div>
                  <h4 style={{ margin: '0 0 0.25rem 0', fontSize: '0.9rem', fontWeight: 600 }}>Contact Photo</h4>
                  {!isViewOnly && (
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <label style={contactListStyles.docUploadLabel}>
                        Upload Image
                        <input
                          type="file"
                          accept="image/*"
                          style={{ display: 'none' }}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) onUploadPhoto(file);
                          }}
                        />
                      </label>
                      {formData.photo && (
                        <Button variant="secondary" type="button" onClick={() => setFormData({ ...formData, photo: '' })}>
                          Remove
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label style={contactListStyles.fieldLabelMedium}>Code</label>
                <Input
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  placeholder={`e.g. ${role.slice(0, 4)}-1002`}
                  required
                  disabled={isViewOnly}
                />
                {isValidatingCode && (
                  <span style={contactListStyles.statusValidating} role="status" aria-busy="true" />
                )}
                {!isValidatingCode && hasValidatedCode && codeExists && (
                  <span style={contactListStyles.statusError}>This code is already in use</span>
                )}
                {!isValidatingCode && hasValidatedCode && !codeExists && (
                  <span style={contactListStyles.statusSuccess}>Code is available</span>
                )}
              </div>

              <div>
                <label style={contactListStyles.fieldLabelMedium}>Display Name</label>
                <Input
                  value={formData.display_name}
                  onChange={(e) => setFormData({ ...formData, display_name: e.target.value })}
                  placeholder="e.g. John Doe"
                  required
                  disabled={isViewOnly}
                />
              </div>

              <div>
                <label style={contactListStyles.fieldLabelMedium}>Organisation</label>
                <Select
                  value={formData.organisation_id || ''}
                  onChange={(val) => setFormData({ ...formData, organisation_id: val as string })}
                  async={{
                    url: '/contacts/organisations',
                    searchParam: 'search',
                    transform: (res: any) =>
                      (res?.data || []).map((org: any) => ({
                        value: org.id,
                        label: `${org.name} (${org.code})`,
                      })),
                  }}
                  options={[
                    { value: '', label: '-- None --' },
                    ...(selectedItem?.organisation
                      ? [{ value: selectedItem.organisation.id, label: `${selectedItem.organisation.name} (${selectedItem.organisation.code})` }]
                      : []),
                  ]}
                  placeholder="Select Organisation"
                  disabled={isViewOnly}
                  onCreateOption={(search) => {
                    triggerCreateMaster(
                      'organisations',
                      'Organisation',
                      (newId) => setFormData({ ...formData, organisation_id: newId }),
                      search
                    );
                  }}
                  createOptionText={(search) => (search ? `Create "${search}"` : 'Create new organisation')}
                />
              </div>

              <div>
                <label style={contactListStyles.fieldLabelMedium}>Contact Type</label>
                <Select
                  value={formData.contact_type || ''}
                  onChange={(val) => setFormData({ ...formData, contact_type: val as string })}
                  options={contactTypes.map((t: any) => ({ label: t.name, value: t.code }))}
                  placeholder="Select Contact Type"
                  disabled={isViewOnly}
                  onCreateOption={(search) => {
                    triggerCreateMaster('contact-types', 'Contact Type', onSelectMasterContactType, search);
                  }}
                  createOptionText={(search) => (search ? `Create "${search}"` : 'Create new contact type')}
                />
              </div>

              <div>
                <label style={contactListStyles.fieldLabelMedium}>Email Address</label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="e.g. contact@example.com"
                  disabled={isViewOnly}
                />
              </div>

              <div style={contactListStyles.twoColRow}>
                <div style={contactListStyles.flex1Col}>
                  <label style={contactListStyles.fieldLabelMedium}>Phone</label>
                  <Input
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    disabled={isViewOnly}
                  />
                </div>
                <div style={contactListStyles.flex1Col}>
                  <label style={contactListStyles.fieldLabelMedium}>Mobile</label>
                  <Input
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    placeholder="+91 98765 43210"
                    disabled={isViewOnly}
                  />
                </div>
              </div>

              <div>
                <label style={contactListStyles.fieldLabelMedium}>Status</label>
                <Select
                  value={formData.status}
                  onChange={(val) => setFormData({ ...formData, status: val as string })}
                  options={[
                    { value: 'ACTIVE', label: 'Active' },
                    { value: 'INACTIVE', label: 'Inactive' },
                  ]}
                  placeholder="Select Status"
                  disabled={isViewOnly}
                />
              </div>

              <div>
                <label style={contactListStyles.fieldLabelMedium}>Description / Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Add description or notes here..."
                  disabled={isViewOnly}
                  style={{ width: '100%', padding: '0.625rem', borderRadius: '6px', minHeight: '85px', fontFamily: 'inherit' }}
                />
              </div>

              <ContactListRoleSection
                role={role}
                formData={formData}
                setFormData={setFormData}
                isViewOnly={isViewOnly}
              />
            </div>

            <ContactListAddressesDocs
              formData={formData}
              setFormData={setFormData}
              isViewOnly={isViewOnly}
              documentTypes={documentTypes}
              triggerCreateMaster={triggerCreateMaster}
              onSelectMasterDocType={onSelectMasterDocType}
              onUploadDocumentFile={onUploadDocumentFile}
              resolveDocumentUrl={resolveDocumentUrl}
            />
          </div>

          <div style={contactListStyles.modalFooterToolbar}>
            <Button variant="secondary" type="button" onClick={() => setShowModal(false)}>
              {isViewOnly ? 'Close' : 'Cancel'}
            </Button>
            {!isViewOnly && (
              <Button variant="primary" type="submit" disabled={codeExists}>
                {selectedItem ? 'Update' : 'Save'}
              </Button>
            )}
          </div>
        </form>
      </div>
    </>
  );
};
