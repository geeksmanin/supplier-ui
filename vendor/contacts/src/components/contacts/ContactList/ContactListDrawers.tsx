import React from 'react';
import { Button, Input, Select, ConfirmModal, uploadMediaFile } from '@geeksman/core-ui';
import { contactListStyles } from './ContactList.styles';
import { Contact } from './useContactList';

export interface ContactListDrawersProps {
  confirmDeleteId: string | null;
  itemToDelete?: Contact;
  label: string;
  handleConfirmDelete: () => void;
  setConfirmDeleteId: (id: string | null) => void;
  masterCreateConfig: any;
  setMasterCreateConfig: (cfg: any) => void;
  masterCodeExists: boolean;
  isMasterValidatingCode: boolean;
  hasMasterValidatedCode: boolean;
  showToast: (msg: string, type?: 'success' | 'error' | 'info' | 'warning') => void;
  handleCreateMaster: (type: string, payload: any) => Promise<string | null>;
  groups: any[];
  industries: any[];
  categories: any[];
  types: any[];
  constitutions: any[];
}

export const ContactListDrawers: React.FC<ContactListDrawersProps> = ({
  confirmDeleteId,
  itemToDelete,
  label,
  handleConfirmDelete,
  setConfirmDeleteId,
  masterCreateConfig,
  setMasterCreateConfig,
  masterCodeExists,
  isMasterValidatingCode,
  hasMasterValidatedCode,
  showToast,
  handleCreateMaster,
  groups,
  industries,
  categories,
  types,
  constitutions,
}) => {
  return (
    <>
      <ConfirmModal
        isOpen={confirmDeleteId !== null}
        title="Delete Confirmation"
        message={`Are you sure you want to delete the ${label.toLowerCase()} "${itemToDelete?.display_name || ''}" (${itemToDelete?.code || ''})?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDeleteId(null)}
        confirmText="Delete"
        variant="danger"
      />

      {/* Sidebar/Centered sub-modal for creating Master Data on the fly */}
      {masterCreateConfig?.isOpen && (
        <>
          <div style={contactListStyles.backdrop} onClick={() => setMasterCreateConfig(null)} />

          <div style={contactListStyles.drawer}>
            <div style={contactListStyles.drawerHeader}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={contactListStyles.drawerIconWrap}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2L2 7l10 5 10-5-10-5z" />
                    <path d="M2 17l10 5 10-5" />
                    <path d="M2 12l10 5 10-5" />
                  </svg>
                </div>
                <div>
                  <h3 style={contactListStyles.drawerTitle}>
                    New {masterCreateConfig.label}
                  </h3>
                  <span style={contactListStyles.drawerSubtitle}>
                    Configure {masterCreateConfig.label} option on the fly
                  </span>
                </div>
              </div>
              <button
                onClick={() => setMasterCreateConfig(null)}
                style={contactListStyles.drawerCloseBtn}
              >
                &times;
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!masterCreateConfig.name.trim() || !masterCreateConfig.code.trim()) return;
                if (masterCodeExists) {
                  showToast('Cannot save: The code is already in use.', 'error');
                  return;
                }
                const payload: any = {
                  code: masterCreateConfig.code.trim(),
                  name: masterCreateConfig.name.trim(),
                  description: masterCreateConfig.description.trim(),
                  sort_order: Number(masterCreateConfig.sort_order),
                  status: masterCreateConfig.status,
                };
                if (masterCreateConfig.type === 'organisations') {
                  payload.organisation_code = (masterCreateConfig.organisation_code || '').trim() || masterCreateConfig.code.trim();
                  payload.internal_code = (masterCreateConfig.internal_code || '').trim() || masterCreateConfig.code.trim();
                  payload.logo = masterCreateConfig.logo || '';
                  payload.organisation_group_id = masterCreateConfig.organisation_group_id || undefined;
                  payload.industry_id = masterCreateConfig.industry_id || undefined;
                  payload.organisation_category_id = masterCreateConfig.organisation_category_id || undefined;
                  payload.organisation_type_id = masterCreateConfig.organisation_type_id || undefined;
                  payload.constitution_type_id = masterCreateConfig.constitution_type_id || undefined;
                  payload.primary_contact_name = masterCreateConfig.primary_contact_name || undefined;
                  payload.primary_contact_designation = masterCreateConfig.primary_contact_designation || undefined;
                  payload.primary_contact_email = masterCreateConfig.primary_contact_email || undefined;
                  payload.primary_contact_phone = masterCreateConfig.primary_contact_phone || undefined;
                }
                if (masterCreateConfig.type === 'document-types' || masterCreateConfig.type === 'address-types') {
                  payload.owner_entity = 'ORGANISATION';
                }
                const newId = await handleCreateMaster(masterCreateConfig.type, payload);
                if (newId) {
                  masterCreateConfig.onSuccess(newId);
                }
                setMasterCreateConfig(null);
              }}
              style={contactListStyles.drawerForm}
            >
              {masterCreateConfig.type === 'organisations' ? (
                <>
                  {/* Name field */}
                  <div>
                    <label style={contactListStyles.fieldLabel}>Name</label>
                    <Input
                      value={masterCreateConfig.name}
                      onChange={(e) => setMasterCreateConfig({ ...masterCreateConfig, name: e.target.value })}
                      placeholder="Enter organisation name..."
                      required
                      autoFocus
                    />
                  </div>

                  {/* Logo Upload Section */}
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <div style={contactListStyles.logoPreviewWrap}>
                      {masterCreateConfig.logo ? (
                        <img src={masterCreateConfig.logo} alt="Logo" style={contactListStyles.logoImg} />
                      ) : (
                        <span style={contactListStyles.noLogoText}>No Logo</span>
                      )}
                    </div>
                    <div>
                      <label style={contactListStyles.fieldLabel}>Organisation Logo</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            try {
                              const uploadedUrl = await uploadMediaFile(file, 'general');
                              if (uploadedUrl) {
                                setMasterCreateConfig({ ...masterCreateConfig, logo: uploadedUrl });
                              }
                            } catch (err) {
                              console.error(err);
                              showToast('Upload failed', 'error');
                            }
                          }
                        }}
                        style={contactListStyles.fileInput}
                      />
                    </div>
                  </div>

                  {/* Code inputs side-by-side */}
                  <div style={contactListStyles.twoColRow}>
                    <div style={contactListStyles.flex1Col}>
                      <label style={contactListStyles.fieldLabel}>Code</label>
                      <Input
                        value={masterCreateConfig.code}
                        onChange={(e) => setMasterCreateConfig({ ...masterCreateConfig, code: e.target.value })}
                        required
                      />
                      {isMasterValidatingCode && (
                        <span style={contactListStyles.statusValidating}>
                          ⏳ Checking availability...
                        </span>
                      )}
                      {!isMasterValidatingCode && hasMasterValidatedCode && masterCodeExists && (
                        <span style={contactListStyles.statusError}>
                          ❌ This code is already in use
                        </span>
                      )}
                      {!isMasterValidatingCode && hasMasterValidatedCode && !masterCodeExists && (
                        <span style={contactListStyles.statusSuccess}>
                          ✓ Code is available
                        </span>
                      )}
                    </div>
                    <div style={contactListStyles.flex1Col}>
                      <label style={contactListStyles.fieldLabel}>Org Code</label>
                      <Input
                        value={masterCreateConfig.organisation_code || ''}
                        onChange={(e) => setMasterCreateConfig({ ...masterCreateConfig, organisation_code: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  {/* Internal Code & Status */}
                  <div style={contactListStyles.twoColRow}>
                    <div style={contactListStyles.flex1Col}>
                      <label style={contactListStyles.fieldLabel}>Internal Code</label>
                      <Input
                        value={masterCreateConfig.internal_code || ''}
                        onChange={(e) => setMasterCreateConfig({ ...masterCreateConfig, internal_code: e.target.value })}
                        required
                      />
                    </div>
                    <div style={contactListStyles.flex1Col}>
                      <label style={contactListStyles.fieldLabel}>Status</label>
                      <Select
                        value={masterCreateConfig.status}
                        onChange={(val) => setMasterCreateConfig({ ...masterCreateConfig, status: val as string })}
                        options={[
                          { value: 'ACTIVE', label: 'Active' },
                          { value: 'INACTIVE', label: 'Inactive' },
                        ]}
                        placeholder="Select Status"
                      />
                    </div>
                  </div>

                  {/* Group & Industry */}
                  <div style={contactListStyles.twoColRow}>
                    <div style={contactListStyles.flex1Col}>
                      <label style={contactListStyles.fieldLabel}>Group</label>
                      <Select
                        value={masterCreateConfig.organisation_group_id || ''}
                        onChange={(val) => setMasterCreateConfig({ ...masterCreateConfig, organisation_group_id: val as string })}
                        options={groups.map((g) => ({ value: g.id, label: g.name }))}
                        placeholder="Select Group"
                      />
                    </div>
                    <div style={contactListStyles.flex1Col}>
                      <label style={contactListStyles.fieldLabel}>Industry</label>
                      <Select
                        value={masterCreateConfig.industry_id || ''}
                        onChange={(val) => setMasterCreateConfig({ ...masterCreateConfig, industry_id: val as string })}
                        options={industries.map((i) => ({ value: i.id, label: i.name }))}
                        placeholder="Select Industry"
                      />
                    </div>
                  </div>

                  {/* Category & Type */}
                  <div style={contactListStyles.twoColRow}>
                    <div style={contactListStyles.flex1Col}>
                      <label style={contactListStyles.fieldLabel}>Category</label>
                      <Select
                        value={masterCreateConfig.organisation_category_id || ''}
                        onChange={(val) => setMasterCreateConfig({ ...masterCreateConfig, organisation_category_id: val as string })}
                        options={categories.map((c) => ({ value: c.id, label: c.name }))}
                        placeholder="Select Category"
                      />
                    </div>
                    <div style={contactListStyles.flex1Col}>
                      <label style={contactListStyles.fieldLabel}>Type</label>
                      <Select
                        value={masterCreateConfig.organisation_type_id || ''}
                        onChange={(val) => setMasterCreateConfig({ ...masterCreateConfig, organisation_type_id: val as string })}
                        options={types.map((t) => ({ value: t.id, label: t.name }))}
                        placeholder="Select Type"
                      />
                    </div>
                  </div>

                  {/* Constitution & Remark */}
                  <div style={contactListStyles.twoColRow}>
                    <div style={contactListStyles.flex1Col}>
                      <label style={contactListStyles.fieldLabel}>Constitution</label>
                      <Select
                        value={masterCreateConfig.constitution_type_id || ''}
                        onChange={(val) => setMasterCreateConfig({ ...masterCreateConfig, constitution_type_id: val as string })}
                        options={constitutions.map((con) => ({ value: con.id, label: con.name }))}
                        placeholder="Select Constitution"
                      />
                    </div>
                    <div style={contactListStyles.flex1Col}>
                      <label style={contactListStyles.fieldLabel}>Remark</label>
                      <Input
                        value={masterCreateConfig.description || ''}
                        onChange={(e) => setMasterCreateConfig({ ...masterCreateConfig, description: e.target.value })}
                        placeholder="Enter remark..."
                      />
                    </div>
                  </div>

                  {/* Primary Contact Details */}
                  <div style={contactListStyles.primaryContactSection}>
                    <h4 style={contactListStyles.primaryContactHeading}>Primary Contact Details</h4>
                    <div style={contactListStyles.twoColRow}>
                      <div style={contactListStyles.flex1Col}>
                        <label style={contactListStyles.fieldLabel}>Contact Name</label>
                        <Input value={masterCreateConfig.primary_contact_name || ''} onChange={(e) => setMasterCreateConfig({ ...masterCreateConfig, primary_contact_name: e.target.value })} />
                      </div>
                      <div style={contactListStyles.flex1Col}>
                        <label style={contactListStyles.fieldLabel}>Designation</label>
                        <Input value={masterCreateConfig.primary_contact_designation || ''} onChange={(e) => setMasterCreateConfig({ ...masterCreateConfig, primary_contact_designation: e.target.value })} />
                      </div>
                    </div>
                    <div style={{ ...contactListStyles.twoColRow, marginTop: '1rem' }}>
                      <div style={contactListStyles.flex1Col}>
                        <label style={contactListStyles.fieldLabel}>Email</label>
                        <Input type="email" value={masterCreateConfig.primary_contact_email || ''} onChange={(e) => setMasterCreateConfig({ ...masterCreateConfig, primary_contact_email: e.target.value })} />
                      </div>
                      <div style={contactListStyles.flex1Col}>
                        <label style={contactListStyles.fieldLabel}>Phone</label>
                        <Input value={masterCreateConfig.primary_contact_phone || ''} onChange={(e) => setMasterCreateConfig({ ...masterCreateConfig, primary_contact_phone: e.target.value })} />
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label style={contactListStyles.fieldLabel}>Code</label>
                    <Input
                      value={masterCreateConfig.code}
                      onChange={(e) => setMasterCreateConfig({ ...masterCreateConfig, code: e.target.value })}
                      required
                    />
                    {isMasterValidatingCode && (
                      <span style={contactListStyles.statusValidating}>
                        ⏳ Checking availability...
                      </span>
                    )}
                    {!isMasterValidatingCode && hasMasterValidatedCode && masterCodeExists && (
                      <span style={contactListStyles.statusError}>
                        ❌ This code is already in use
                      </span>
                    )}
                    {!isMasterValidatingCode && hasMasterValidatedCode && !masterCodeExists && (
                      <span style={contactListStyles.statusSuccess}>
                        ✓ Code is available
                      </span>
                    )}
                  </div>

                  <div>
                    <label style={contactListStyles.fieldLabel}>Name</label>
                    <Input
                      value={masterCreateConfig.name}
                      onChange={(e) => setMasterCreateConfig({ ...masterCreateConfig, name: e.target.value })}
                      placeholder={`Enter ${masterCreateConfig.label.toLowerCase()} name...`}
                      required
                      autoFocus
                    />
                  </div>

                  <div>
                    <label style={contactListStyles.fieldLabel}>Description</label>
                    <textarea
                      value={masterCreateConfig.description}
                      onChange={(e) => setMasterCreateConfig({ ...masterCreateConfig, description: e.target.value })}
                      placeholder="Enter description..."
                      style={contactListStyles.textarea}
                    />
                  </div>

                  <div>
                    <label style={contactListStyles.fieldLabel}>Status</label>
                    <Select
                      value={masterCreateConfig.status}
                      onChange={(val) => setMasterCreateConfig({ ...masterCreateConfig, status: val as string })}
                      options={[
                        { value: 'ACTIVE', label: 'Active' },
                        { value: 'INACTIVE', label: 'Inactive' },
                      ]}
                      placeholder="Select Status"
                    />
                  </div>
                </>
              )}

              <div style={contactListStyles.drawerFooter}>
                <Button variant="secondary" onClick={() => setMasterCreateConfig(null)}>Cancel</Button>
                <Button
                  variant="primary"
                  type="submit"
                  disabled={masterCodeExists || !masterCreateConfig.name.trim() || !masterCreateConfig.code.trim()}
                >
                  Save
                </Button>
              </div>
            </form>
          </div>
        </>
      )}
    </>
  );
};

