import { Button, Input, Select, uploadMediaFile, INDIAN_STATES_OPTIONS } from '@geeksman/core-ui';
import { fetchPostalCodeDetails } from '../../services/postalService';
import { usePicklistMaster } from '../../hooks/usePicklistMaster';
import { orgDrawerStyles } from './OrganisationCreateDrawer.styles';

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
  addressTypes,
  documentTypes,
  formData,
  setFormData,
  masterCreateConfig,
  setMasterCreateConfig,
  masterCodeExists,
  isMasterValidatingCode,
  hasMasterValidatedCode,
  triggerCreateMaster,
  handleCreateMaster,
  handleSubmitOrg
}) => {
  const { fetchPicklist } = usePicklistMaster();
  if (!isOpen) return null;

  const backdropStyles: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.3)',
    backdropFilter: 'blur(4px)',
    zIndex: 11000
  };

  const bottomSheetStyles: React.CSSProperties = {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    maxHeight: '85vh',
    backgroundColor: '#ffffff',
    borderTopLeftRadius: '20px',
    borderTopRightRadius: '20px',
    boxShadow: '0 -4px 15px rgba(0, 0, 0, 0.1)',
    zIndex: 11001,
    display: 'flex',
    flexDirection: 'column',
    overflowY: 'auto',
    paddingBottom: '2rem',
    animation: 'slideUp 0.3s ease-out'
  };

  const subBackdropStyles: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.15)',
    backdropFilter: 'blur(4px)',
    zIndex: 12000
  };

  const subBottomSheetStyles: React.CSSProperties = {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    maxHeight: '70vh',
    backgroundColor: '#ffffff',
    borderTopLeftRadius: '20px',
    borderTopRightRadius: '20px',
    boxShadow: '0 -4px 15px rgba(0, 0, 0, 0.1)',
    zIndex: 12001,
    display: 'flex',
    flexDirection: 'column',
    overflowY: 'auto',
    paddingBottom: '2rem',
    animation: 'slideUp 0.3s ease-out'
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
            <Input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
          </div>

          <div>
            <label style={orgDrawerStyles.fieldLabelMobile}>Organisation Code</label>
            <Input
              value={formData.organisation_code}
              onChange={e => setFormData({ ...formData, organisation_code: e.target.value })}
              disabled={formData.auto_generate_code}
              placeholder={formData.auto_generate_code ? "Auto-generated" : "Enter Code"}
            />
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: '#475569', marginTop: '4px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={formData.auto_generate_code}
                onChange={e => setFormData({ ...formData, auto_generate_code: e.target.checked })}
              />
              Auto-generate Code
            </label>
          </div>

          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div style={{ width: '60px', height: '60px', borderRadius: '12px', border: '2px dashed #cbd5e1', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', backgroundColor: '#f8fafc' }}>
              {formData.logo ? (
                <img src={formData.logo} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <span style={{ fontSize: '0.75rem', color: '#64748b', textAlign: 'center' }}>No Logo</span>
              )}
            </div>
            <div>
              <label style={orgDrawerStyles.fieldLabelMobile}>Organisation Logo</label>
              <input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const fData = new FormData();
                    fData.append('file', file);
                    fData.append('bucket', 'general');
                      try {
                        const { uploadMediaFile } = await import('@geeksman/core-ui');
                        const uploadedUrl = await uploadMediaFile(file, 'organisations');
                        if (uploadedUrl) {
                          setFormData({ ...formData, logo: uploadedUrl });
                        }
                      } catch (err) {
                        console.error('Failed to upload logo:', err);
                      }
                  }
                }}
                style={{ fontSize: '0.8rem' }}
              />
            </div>
          </div>

          <div style={orgDrawerStyles.rowGap05}>
            <div style={orgDrawerStyles.flex1}>
              <label style={orgDrawerStyles.fieldLabelMobile}>Code</label>
              <Input value={formData.code} onChange={e => setFormData({ ...formData, code: e.target.value })} required />
              {codeExists && (
                <span style={{ display: 'block', color: '#ef4444', fontSize: '0.7rem', marginTop: '0.2rem', fontWeight: 600 }}>
                  ⚠ This code is already in use
                </span>
              )}
            </div>
            <div style={orgDrawerStyles.flex1}>
              <label style={orgDrawerStyles.fieldLabelMobile}>Org Code</label>
              <Input value={formData.organisation_code} onChange={e => setFormData({ ...formData, organisation_code: e.target.value })} required />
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
                  { value: 'INACTIVE', label: 'Inactive' }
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
                options={groups.map(g => ({ value: g.id, label: g.name }))}
                placeholder="Select Group"
                onCreateOption={(search) => {
                  triggerCreateMaster('organisation-groups', 'Group', (newId) => {
                    setFormData({ ...formData, organisation_group_id: newId });
                  });
                }}
                createOptionText={(search) => search ? `Create "${search}"` : 'Create new group'}
              />
            </div>
            <div style={orgDrawerStyles.flex1}>
              <label style={orgDrawerStyles.fieldLabelMobile}>Industry</label>
              <Select
                value={formData.industry_id}
                onChange={(val) => setFormData({ ...formData, industry_id: val as string })}
                options={industries.map(i => ({ value: i.id, label: i.name }))}
                placeholder="Select Industry"
                onCreateOption={(search) => {
                  triggerCreateMaster('industries', 'Industry', (newId) => {
                    setFormData({ ...formData, industry_id: newId });
                  });
                }}
                createOptionText={(search) => search ? `Create "${search}"` : 'Create new industry'}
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
                  setFormData({
                    ...formData,
                    category_ids: next
                  });
                }}
                multi
                options={categories.map(c => ({ value: c.id, label: c.name }))}
                placeholder="Select Categories"
                onCreateOption={(search) => {
                  triggerCreateMaster('organisation-categories', 'Category', (newId) => {
                    setFormData((prev: any) => ({
                      ...prev,
                      category_ids: [...(prev.category_ids || []), newId]
                    }));
                  });
                }}
                createOptionText={(search) => search ? `Create "${search}"` : 'Create new category'}
              />
            </div>
            <div style={orgDrawerStyles.flex1}>
              <label style={orgDrawerStyles.fieldLabelMobile}>Type</label>
              <Select
                value={formData.organisation_type_id}
                onChange={(val) => setFormData({ ...formData, organisation_type_id: val as string })}
                options={types.map(t => ({ value: t.id, label: t.name }))}
                placeholder="Select Type"
                onCreateOption={(search) => {
                  triggerCreateMaster('organisation-types', 'Type', (newId) => {
                    setFormData({ ...formData, organisation_type_id: newId });
                  });
                }}
                createOptionText={(search) => search ? `Create "${search}"` : 'Create new type'}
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
                  setFormData({
                    ...formData,
                    business_category_ids: next,
                    business_category_id: next[0] || ''
                  });
                }}
                multi
                options={businessCategories.map(b => ({ value: b.id, label: b.name }))}
                placeholder="Select Business Categories"
                onCreateOption={(search) => {
                  triggerCreateMaster('business-categories', 'Business Category', (newId) => {
                    setFormData((prev: any) => ({
                      ...prev,
                      business_category_ids: [...(prev.business_category_ids || []), newId],
                      business_category_id: prev.business_category_id || newId
                    }));
                  });
                }}
                createOptionText={(search) => search ? `Create "${search}"` : 'Create new business category'}
              />
            </div>
          </div>

          <div style={orgDrawerStyles.rowGap05}>
            <div style={orgDrawerStyles.flex1}>
              <label style={orgDrawerStyles.fieldLabelMobile}>Constitution</label>
              <Select
                value={formData.constitution_type_id}
                onChange={(val) => setFormData({ ...formData, constitution_type_id: val as string })}
                options={constitutions.map(con => ({ value: con.id, label: con.name }))}
                placeholder="Select Constitution"
                onCreateOption={(search) => {
                  triggerCreateMaster('constitution-types', 'Constitution', (newId) => {
                    setFormData({ ...formData, constitution_type_id: newId });
                  });
                }}
                createOptionText={(search) => search ? `Create "${search}"` : 'Create new constitution'}
              />
            </div>
            <div style={orgDrawerStyles.flex1}>
              <label style={orgDrawerStyles.fieldLabelMobile}>Remark</label>
              <Input value={formData.remark} onChange={e => setFormData({ ...formData, remark: e.target.value })} />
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
                { value: 'PriceC', label: 'Price Level C' }
              ]}
              placeholder="Select Price Level"
            />
          </div>

          <div style={orgDrawerStyles.sectionDivider}>
            <h4 style={orgDrawerStyles.sectionTitleMobile}>Primary Contact Details</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div>
                <label style={orgDrawerStyles.fieldLabelMobile}>Contact Name</label>
                <Input value={formData.primary_contact_name} onChange={e => setFormData({ ...formData, primary_contact_name: e.target.value })} />
              </div>
              <div>
                <label style={orgDrawerStyles.fieldLabelMobile}>Designation</label>
                <Input value={formData.primary_contact_designation} onChange={e => setFormData({ ...formData, primary_contact_designation: e.target.value })} />
              </div>
              <div>
                <label style={orgDrawerStyles.fieldLabelMobile}>Email</label>
                <Input type="email" value={formData.primary_contact_email} onChange={e => setFormData({ ...formData, primary_contact_email: e.target.value })} />
              </div>
              <div>
                <label style={orgDrawerStyles.fieldLabelMobile}>Phone</label>
                <Input value={formData.primary_contact_phone} onChange={e => setFormData({ ...formData, primary_contact_phone: e.target.value })} />
              </div>
            </div>
          </div>

          {/* Addresses Section */}
          <div style={orgDrawerStyles.sectionDivider}>
            <h4 style={orgDrawerStyles.sectionTitleMobile}>Addresses</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '1rem' }}>
              {/* Billing Address */}
              <div>
                <h5 style={{ margin: '0 0 0.5rem 0', color: '#475569', fontWeight: 600, fontSize: '0.8rem' }}>Billing Address</h5>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <Input placeholder="Address Line 1" value={formData.billing_address.address_line1} onChange={e => setFormData({
                    ...formData,
                    billing_address: { ...formData.billing_address, address_line1: e.target.value }
                  })} />
                  <Input placeholder="Address Line 2" value={formData.billing_address.address_line2} onChange={e => setFormData({
                    ...formData,
                    billing_address: { ...formData.billing_address, address_line2: e.target.value }
                  })} />
                  <div style={orgDrawerStyles.grid2}>
                    <Input
                      placeholder="Pincode"
                      value={formData.billing_address.postal_code}
                      maxLength={6}
                      onChange={e => {
                        const pin = e.target.value.replace(/\D/g, '').slice(0, 6);
                        setFormData((prev: any) => ({
                          ...prev,
                          billing_address: { ...prev.billing_address, postal_code: pin }
                        }));
                        if (pin.length === 6) {
                          fetchPostalCodeDetails(pin).then(details => {
                            if (details) {
                              setFormData((prev: any) => ({
                                ...prev,
                                billing_address: {
                                  ...prev.billing_address,
                                  district: (details.districts && details.districts.length > 0 ? details.districts[0] : (details.city || prev.billing_address.district || '')),
                                  city: details.city || prev.billing_address.city,
                                  state: details.state || prev.billing_address.state,
                                  country: prev.billing_address.country || 'India'
                                }
                              }));
                            }
                          });
                        }
                      }}
                    />
                    <div style={orgDrawerStyles.minWidth0}>
                      <Select
                        placeholder="State"
                        options={INDIAN_STATES_OPTIONS}
                        value={formData.billing_address.state}
                        onChange={val => setFormData({
                          ...formData,
                          billing_address: { ...formData.billing_address, state: Array.isArray(val) ? val[0] : val }
                        })}
                        onCreateOption={newVal => setFormData({
                          ...formData,
                          billing_address: { ...formData.billing_address, state: newVal.trim() }
                        })}
                        createOptionText={term => `Use: "${term}"`}
                      />
                    </div>
                  </div>
                  <div style={orgDrawerStyles.grid2}>
                    <Input placeholder="District" value={formData.billing_address.district || ''} onChange={e => setFormData({
                      ...formData,
                      billing_address: { ...formData.billing_address, district: e.target.value }
                    })} />
                    <Input placeholder="City" value={formData.billing_address.city} onChange={e => setFormData({
                      ...formData,
                      billing_address: { ...formData.billing_address, city: e.target.value }
                    })} />
                  </div>
                  <div style={{ marginTop: '0.5rem' }}>
                    <Input placeholder="Country" value={formData.billing_address.country || 'India'} onChange={e => setFormData({
                      ...formData,
                      billing_address: { ...formData.billing_address, country: e.target.value }
                    })} />
                  </div>
                </div>
              </div>

              {/* Shipping Address */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <h5 style={{ margin: 0, color: '#475569', fontWeight: 600, fontSize: '0.8rem' }}>Shipping Address</h5>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, shipping_address: { ...formData.billing_address } })}
                    style={{ background: 'none', border: 'none', color: '#1e3a8a', fontSize: '0.75rem', cursor: 'pointer', fontWeight: 600 }}
                  >
                    Copy Billing Address
                  </button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <Input placeholder="Address Line 1" value={formData.shipping_address.address_line1} onChange={e => setFormData({
                    ...formData,
                    shipping_address: { ...formData.shipping_address, address_line1: e.target.value }
                  })} />
                  <Input placeholder="Address Line 2" value={formData.shipping_address.address_line2} onChange={e => setFormData({
                    ...formData,
                    shipping_address: { ...formData.shipping_address, address_line2: e.target.value }
                  })} />
                  <div style={orgDrawerStyles.grid2}>
                    <Input
                      placeholder="Pincode"
                      value={formData.shipping_address.postal_code}
                      maxLength={6}
                      onChange={e => {
                        const pin = e.target.value.replace(/\D/g, '').slice(0, 6);
                        setFormData((prev: any) => ({
                          ...prev,
                          shipping_address: { ...prev.shipping_address, postal_code: pin }
                        }));
                        if (pin.length === 6) {
                          fetchPostalCodeDetails(pin).then(details => {
                            if (details) {
                              setFormData((prev: any) => ({
                                ...prev,
                                shipping_address: {
                                  ...prev.shipping_address,
                                  district: (details.districts && details.districts.length > 0 ? details.districts[0] : (details.city || prev.shipping_address.district || '')),
                                  city: details.city || prev.shipping_address.city,
                                  state: details.state || prev.shipping_address.state,
                                  country: prev.shipping_address.country || 'India'
                                }
                              }));
                            }
                          });
                        }
                      }}
                    />
                    <div style={orgDrawerStyles.minWidth0}>
                      <Select
                        placeholder="State"
                        options={INDIAN_STATES_OPTIONS}
                        value={formData.shipping_address.state}
                        onChange={val => setFormData({
                          ...formData,
                          shipping_address: { ...formData.shipping_address, state: Array.isArray(val) ? val[0] : val }
                        })}
                        onCreateOption={newVal => setFormData({
                          ...formData,
                          shipping_address: { ...formData.shipping_address, state: newVal.trim() }
                        })}
                        createOptionText={term => `Use: "${term}"`}
                      />
                    </div>
                  </div>
                  <div style={orgDrawerStyles.grid2}>
                    <Input placeholder="District" value={formData.shipping_address.district || ''} onChange={e => setFormData({
                      ...formData,
                      shipping_address: { ...formData.shipping_address, district: e.target.value }
                    })} />
                    <Input placeholder="City" value={formData.shipping_address.city} onChange={e => setFormData({
                      ...formData,
                      shipping_address: { ...formData.shipping_address, city: e.target.value }
                    })} />
                  </div>
                  <div style={{ marginTop: '0.5rem' }}>
                    <Input placeholder="Country" value={formData.shipping_address.country || 'India'} onChange={e => setFormData({
                      ...formData,
                      shipping_address: { ...formData.shipping_address, country: e.target.value }
                    })} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Documents Section */}
          <div style={orgDrawerStyles.sectionDivider}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h4 style={orgDrawerStyles.sectionTitleNoMarginMobile}>Required & Custom Documents</h4>
              <Button
                variant="secondary"
                type="button"
                onClick={() => {
                  setFormData({
                    ...formData,
                    documents: [...formData.documents, { name: '', document_type: '', file_id: '', number: '' }]
                  });
                }}
              >
                + Add Document
              </Button>
            </div>

            <div style={orgDrawerStyles.documentListCol}>
              {formData.documents.map((doc: any, idx: number) => (
                <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '0.75rem', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', position: 'relative' }}>
                  <button
                    type="button"
                    onClick={() => {
                      const updatedDocs = formData.documents.filter((_: any, dIdx: number) => dIdx !== idx);
                      setFormData({ ...formData, documents: updatedDocs });
                    }}
                    style={{ position: 'absolute', top: '0.25rem', right: '0.5rem', border: 'none', background: 'none', color: '#ef4444', fontSize: '1.25rem', cursor: 'pointer' }}
                  >
                    &times;
                  </button>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Document Type</label>
                    <Select
                      value={doc.document_type}
                      onChange={(val) => {
                        const updatedDocs = [...formData.documents];
                        updatedDocs[idx].document_type = val as string;
                        updatedDocs[idx].name = val as string;
                        setFormData({ ...formData, documents: updatedDocs });
                      }}
                      options={documentTypes.map((d: any) => ({
                        value: d.name,
                        label: `${d.name} ${d.is_mandatory ? '(Mandatory)' : ''}`
                      }))}
                      placeholder="Select Type"
                      onCreateOption={(search) => {
                        triggerCreateMaster('document-types', 'Document Type', (newId) => {
                          fetchPicklist('/contacts/document-types').then((res: any) => {
                            const list = res.data || [];
                            const found = list.find((d: any) => d.id === newId);
                            if (found) {
                              const updatedDocs = [...formData.documents];
                              updatedDocs[idx].document_type = found.name;
                              updatedDocs[idx].name = found.name;
                              setFormData({ ...formData, documents: updatedDocs });
                            }
                          });
                        });
                      }}
                      createOptionText={(search) => search ? `Create "${search}"` : 'Create new document type'}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Doc Number</label>
                    <Input
                      placeholder="e.g. GSTIN / Reg No"
                      value={doc.number}
                      onChange={e => {
                        const updatedDocs = [...formData.documents];
                        updatedDocs[idx].number = e.target.value;
                        setFormData({ ...formData, documents: updatedDocs });
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>File Attachment</label>
                    <input
                      type="file"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          try {
                            const uploadedUrl = await uploadMediaFile(file, 'general');
                            if (uploadedUrl) {
                              const updatedDocs = [...formData.documents];
                              updatedDocs[idx].file_id = uploadedUrl;
                              updatedDocs[idx].file_url = uploadedUrl;
                              setFormData({ ...formData, documents: updatedDocs });
                            }
                          } catch (err) {
                            console.error('Document upload error:', err);
                          }
                        }
                      }}
                      style={{ fontSize: '0.75rem' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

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
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!masterCreateConfig.name.trim() || !masterCreateConfig.code.trim()) return;
                if (masterCodeExists) return;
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
              style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}
            >
              <div>
                <label style={orgDrawerStyles.fieldLabelMobile}>Code</label>
                <Input value={masterCreateConfig.code} onChange={e => setMasterCreateConfig({ ...masterCreateConfig, code: e.target.value })} required />
              </div>
              <div>
                <label style={orgDrawerStyles.fieldLabelMobile}>Name</label>
                <Input value={masterCreateConfig.name} onChange={e => setMasterCreateConfig({ ...masterCreateConfig, name: e.target.value })} required />
              </div>
              <div>
                <label style={orgDrawerStyles.fieldLabelMobile}>Description</label>
                <Input value={masterCreateConfig.description} onChange={e => setMasterCreateConfig({ ...masterCreateConfig, description: e.target.value })} />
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
