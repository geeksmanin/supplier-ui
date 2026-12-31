import React from 'react';
import { Button, Input, Select } from '@geeksman/core-ui';
import { orgDrawerStyles } from './OrganisationCreateDrawer.styles';
import { OrganisationCreateDrawerMobileSections } from './OrganisationCreateDrawerMobileSections';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  loading: boolean;
  codeExists: boolean;
  groups: any[];
  industries: any[];
  categories: any[];
  types: any[];
  businessCategories?: any[];
  constitutions: any[];
  addressTypes: any[];
  documentTypes: any[];
  formData: any;
  setFormData: (val: any) => void;
  masterCreateConfig: any;
  setMasterCreateConfig: (val: any) => void;
  masterCodeExists: boolean;
  isMasterValidatingCode: boolean;
  hasMasterValidatedCode: boolean;
  triggerCreateMaster: (type: string, label: string, onSuccess: (newId: string) => void) => void;
  handleCreateMaster: (type: string, payload: any) => Promise<string | null>;
  handleSubmitOrg: (e: React.FormEvent) => void;
  handleMasterCreateSubmit: (e: React.FormEvent) => void;
  handleLogoFileChange: (file: File | null) => void;
  handleDocFileChange: (idx: number, file: File | null) => void;
  handleAddressPinChange: (addressKey: 'billing_address' | 'shipping_address', rawPin: string) => void;
  handleCreateDocumentTypeForRow: (idx: number) => void;
}

export const OrganisationCreateDrawerMobile: React.FC<Props> = ({
  isOpen,
  onClose,
  loading,
  codeExists,
  groups,
  industries,
  categories,
  types,
  businessCategories = [],
  constitutions,
  documentTypes,
  formData,
  setFormData,
  masterCreateConfig,
  setMasterCreateConfig,
  masterCodeExists,
  triggerCreateMaster,
  handleSubmitOrg,
  handleMasterCreateSubmit,
  handleLogoFileChange,
  handleDocFileChange,
  handleAddressPinChange,
  handleCreateDocumentTypeForRow,
}) => {
  if (!isOpen) return null;

  const backdropStyles: React.CSSProperties = {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.3)', backdropFilter: 'blur(4px)', zIndex: 11000,
  };

  const bottomSheetStyles: React.CSSProperties = {
    position: 'fixed', bottom: 0, left: 0, right: 0, maxHeight: '85vh',
    backgroundColor: '#ffffff', borderTopLeftRadius: '20px', borderTopRightRadius: '20px',
    boxShadow: '0 -4px 15px rgba(0, 0, 0, 0.1)', zIndex: 11001,
    display: 'flex', flexDirection: 'column', overflowY: 'auto', paddingBottom: '2rem',
    animation: 'slideUp 0.3s ease-out',
  };

  const subBackdropStyles: React.CSSProperties = {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.15)', backdropFilter: 'blur(4px)', zIndex: 12000,
  };

  const subBottomSheetStyles: React.CSSProperties = {
    position: 'fixed', bottom: 0, left: 0, right: 0, maxHeight: '70vh',
    backgroundColor: '#ffffff', borderTopLeftRadius: '20px', borderTopRightRadius: '20px',
    boxShadow: '0 -4px 15px rgba(0, 0, 0, 0.1)', zIndex: 12001,
    display: 'flex', flexDirection: 'column', overflowY: 'auto', paddingBottom: '2rem',
    animation: 'slideUp 0.3s ease-out',
  };

  return (
    <>
      <style>{`
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
      `}</style>
      <div style={backdropStyles} onClick={onClose} />
      <div style={bottomSheetStyles}>
        <div style={{ padding: '1rem', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={orgDrawerStyles.headerTitleMobile}>Add Organisation</h3>
          <button onClick={onClose} style={orgDrawerStyles.closeBtn}>&times;</button>
        </div>

        <form onSubmit={handleSubmitOrg} style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={orgDrawerStyles.fieldLabelMobile}>Name</label>
            <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
          </div>

          <div>
            <label style={orgDrawerStyles.fieldLabelMobile}>Organisation Code</label>
            <Input
              value={formData.organisation_code}
              onChange={(e) => setFormData({ ...formData, organisation_code: e.target.value })}
              disabled={formData.auto_generate_code}
              placeholder={formData.auto_generate_code ? 'Auto-generated' : 'Enter Code'}
            />
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: '#475569', marginTop: '4px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={formData.auto_generate_code}
                onChange={(e) => setFormData({ ...formData, auto_generate_code: e.target.checked })}
              />
              Auto-generate Code
            </label>
          </div>

          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div style={{ width: '60px', height: '60px', borderRadius: '12px', border: '2px dashed #cbd5e1', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', backgroundColor: '#f8fafc' }}>
              {formData.logo ? (
                <img src={formData.logo} alt="Logo" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <span style={{ fontSize: '0.75rem', color: '#64748b', textAlign: 'center' }}>No Logo</span>
              )}
            </div>
            <div>
              <label style={orgDrawerStyles.fieldLabelMobile}>Organisation Logo</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleLogoFileChange(e.target.files?.[0] || null)}
                style={{ fontSize: '0.8rem' }}
              />
            </div>
          </div>

          <div style={orgDrawerStyles.rowGap05}>
            <div style={orgDrawerStyles.flex1}>
              <label style={orgDrawerStyles.fieldLabelMobile}>Code</label>
              <Input value={formData.code} onChange={(e) => setFormData({ ...formData, code: e.target.value })} required />
              {codeExists && (
                <span style={{ display: 'block', color: '#ef4444', fontSize: '0.7rem', marginTop: '0.2rem', fontWeight: 600 }}>
                  ⚠ This code is already in use
                </span>
              )}
            </div>
            <div style={orgDrawerStyles.flex1}>
              <label style={orgDrawerStyles.fieldLabelMobile}>Org Code</label>
              <Input value={formData.organisation_code} onChange={(e) => setFormData({ ...formData, organisation_code: e.target.value })} required />
            </div>
          </div>

          <div style={orgDrawerStyles.rowGap05}>
            <div style={orgDrawerStyles.flex1}>
              <label style={orgDrawerStyles.fieldLabelMobile}>Status</label>
              <Select
                value={formData.status}
                onChange={(val) => setFormData({ ...formData, status: val as string })}
                options={[
                  { value: 'ACTIVE', label: 'Active' },
                  { value: 'INACTIVE', label: 'Inactive' },
                ]}
                placeholder="Select Status"
              />
            </div>
          </div>

          <div style={orgDrawerStyles.rowGap05}>
            <div style={orgDrawerStyles.flex1}>
              <label style={orgDrawerStyles.fieldLabelMobile}>Group</label>
              <Select
                value={formData.organisation_group_id}
                onChange={(val) => setFormData({ ...formData, organisation_group_id: val as string })}
                options={groups.map((g) => ({ value: g.id, label: g.name }))}
                placeholder="Select Group"
                onCreateOption={() => {
                  triggerCreateMaster('organisation-groups', 'Group', (newId) => {
                    setFormData({ ...formData, organisation_group_id: newId });
                  });
                }}
                createOptionText={(search) => (search ? `Create "${search}"` : 'Create new group')}
              />
            </div>
            <div style={orgDrawerStyles.flex1}>
              <label style={orgDrawerStyles.fieldLabelMobile}>Industry</label>
              <Select
                value={formData.industry_id}
                onChange={(val) => setFormData({ ...formData, industry_id: val as string })}
                options={industries.map((i) => ({ value: i.id, label: i.name }))}
                placeholder="Select Industry"
                onCreateOption={() => {
                  triggerCreateMaster('industries', 'Industry', (newId) => {
                    setFormData({ ...formData, industry_id: newId });
                  });
                }}
                createOptionText={(search) => (search ? `Create "${search}"` : 'Create new industry')}
              />
            </div>
          </div>

          <div style={orgDrawerStyles.rowGap05}>
            <div style={orgDrawerStyles.flex1}>
              <label style={orgDrawerStyles.fieldLabelMobile}>Categories</label>
              <Select
                value={formData.category_ids || []}
                onChange={(val) => {
                  const next = Array.isArray(val) ? val.map(String) : val ? [String(val)] : [];
                  setFormData({ ...formData, category_ids: next });
                }}
                multi
                options={categories.map((c) => ({ value: c.id, label: c.name }))}
                placeholder="Select Categories"
                onCreateOption={() => {
                  triggerCreateMaster('organisation-categories', 'Category', (newId) => {
                    setFormData((prev: any) => ({ ...prev, category_ids: [...(prev.category_ids || []), newId] }));
                  });
                }}
                createOptionText={(search) => (search ? `Create "${search}"` : 'Create new category')}
              />
            </div>
            <div style={orgDrawerStyles.flex1}>
              <label style={orgDrawerStyles.fieldLabelMobile}>Type</label>
              <Select
                value={formData.organisation_type_id}
                onChange={(val) => setFormData({ ...formData, organisation_type_id: val as string })}
                options={types.map((t) => ({ value: t.id, label: t.name }))}
                placeholder="Select Type"
                onCreateOption={() => {
                  triggerCreateMaster('organisation-types', 'Type', (newId) => {
                    setFormData({ ...formData, organisation_type_id: newId });
                  });
                }}
                createOptionText={(search) => (search ? `Create "${search}"` : 'Create new type')}
              />
            </div>
          </div>

          <div style={orgDrawerStyles.rowGap05}>
            <div style={orgDrawerStyles.flex1}>
              <label style={orgDrawerStyles.fieldLabelMobile}>Business Categories</label>
              <Select
                value={formData.business_category_ids && formData.business_category_ids.length > 0 ? formData.business_category_ids : (formData.business_category_id ? [formData.business_category_id] : [])}
                onChange={(val) => {
                  const next = Array.isArray(val) ? val.map(String) : val ? [String(val)] : [];
                  setFormData({ ...formData, business_category_ids: next, business_category_id: next[0] || '' });
                }}
                multi
                options={businessCategories.map((b) => ({ value: b.id, label: b.name }))}
                placeholder="Select Business Categories"
                onCreateOption={() => {
                  triggerCreateMaster('business-categories', 'Business Category', (newId) => {
                    setFormData((prev: any) => ({
                      ...prev,
                      business_category_ids: [...(prev.business_category_ids || []), newId],
                      business_category_id: prev.business_category_id || newId,
                    }));
                  });
                }}
                createOptionText={(search) => (search ? `Create "${search}"` : 'Create new business category')}
              />
            </div>
          </div>

          <div style={orgDrawerStyles.rowGap05}>
            <div style={orgDrawerStyles.flex1}>
              <label style={orgDrawerStyles.fieldLabelMobile}>Constitution</label>
              <Select
                value={formData.constitution_type_id}
                onChange={(val) => setFormData({ ...formData, constitution_type_id: val as string })}
                options={constitutions.map((con) => ({ value: con.id, label: con.name }))}
                placeholder="Select Constitution"
                onCreateOption={() => {
                  triggerCreateMaster('constitution-types', 'Constitution', (newId) => {
                    setFormData({ ...formData, constitution_type_id: newId });
                  });
                }}
                createOptionText={(search) => (search ? `Create "${search}"` : 'Create new constitution')}
              />
            </div>
            <div style={orgDrawerStyles.flex1}>
              <label style={orgDrawerStyles.fieldLabelMobile}>Remark</label>
              <Input value={formData.remark} onChange={(e) => setFormData({ ...formData, remark: e.target.value })} />
            </div>
          </div>

          <div>
            <label style={orgDrawerStyles.fieldLabelMobile}>Price Level</label>
            <Select
              value={formData.price_level}
              onChange={(val) => setFormData({ ...formData, price_level: val as string })}
              options={[
                { value: 'PriceA', label: 'Price Level A' },
                { value: 'PriceB', label: 'Price Level B' },
                { value: 'PriceC', label: 'Price Level C' },
              ]}
              placeholder="Select Price Level"
            />
          </div>

          <div style={orgDrawerStyles.sectionDivider}>
            <h4 style={orgDrawerStyles.sectionTitleMobile}>Primary Contact Details</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div>
                <label style={orgDrawerStyles.fieldLabelMobile}>Contact Name</label>
                <Input value={formData.primary_contact_name} onChange={(e) => setFormData({ ...formData, primary_contact_name: e.target.value })} />
              </div>
              <div>
                <label style={orgDrawerStyles.fieldLabelMobile}>Designation</label>
                <Input value={formData.primary_contact_designation} onChange={(e) => setFormData({ ...formData, primary_contact_designation: e.target.value })} />
              </div>
              <div>
                <label style={orgDrawerStyles.fieldLabelMobile}>Email</label>
                <Input type="email" value={formData.primary_contact_email} onChange={(e) => setFormData({ ...formData, primary_contact_email: e.target.value })} />
              </div>
              <div>
                <label style={orgDrawerStyles.fieldLabelMobile}>Phone</label>
                <Input value={formData.primary_contact_phone} onChange={(e) => setFormData({ ...formData, primary_contact_phone: e.target.value })} />
              </div>
            </div>
          </div>

          <OrganisationCreateDrawerMobileSections
            formData={formData}
            setFormData={setFormData}
            documentTypes={documentTypes}
            onAddressPinChange={handleAddressPinChange}
            onDocFileChange={handleDocFileChange}
            onCreateDocumentTypeForRow={handleCreateDocumentTypeForRow}
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
            <Button variant="danger" onClick={onClose}>Cancel</Button>
            <Button variant="primary" type="submit" disabled={loading || codeExists}>Register</Button>
          </div>
        </form>
      </div>

      {masterCreateConfig?.isOpen && (
        <>
          <div style={subBackdropStyles} onClick={() => setMasterCreateConfig(null)} />
          <div style={subBottomSheetStyles}>
            <div style={{ padding: '1rem', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={orgDrawerStyles.headerTitleMobile}>New {masterCreateConfig.label}</h3>
              <button onClick={() => setMasterCreateConfig(null)} style={orgDrawerStyles.closeBtn}>&times;</button>
            </div>
            <form onSubmit={handleMasterCreateSubmit} style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={orgDrawerStyles.fieldLabelMobile}>Code</label>
                <Input value={masterCreateConfig.code} onChange={(e) => setMasterCreateConfig({ ...masterCreateConfig, code: e.target.value })} required />
              </div>
              <div>
                <label style={orgDrawerStyles.fieldLabelMobile}>Name</label>
                <Input value={masterCreateConfig.name} onChange={(e) => setMasterCreateConfig({ ...masterCreateConfig, name: e.target.value })} required />
              </div>
              <div>
                <label style={orgDrawerStyles.fieldLabelMobile}>Description</label>
                <Input value={masterCreateConfig.description} onChange={(e) => setMasterCreateConfig({ ...masterCreateConfig, description: e.target.value })} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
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
