import { Button, Input, Select, uploadMediaFile, fetchPostalCodeDetails, INDIAN_STATES_OPTIONS } from '@geeksman/core-ui';
import { usePicklistMaster } from '../../hooks/usePicklistMaster';
import { ContactsQuickMasterModal } from '../picklist/ContactsQuickMasterModal';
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

export const OrganisationCreateDrawerDesktop: React.FC<Props> = ({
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

  const sidebarStyles: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    right: 0,
    width: '680px',
    height: '100vh',
    backgroundColor: '#ffffff',
    boxShadow: '-4px 0 15px rgba(0, 0, 0, 0.1)',
    zIndex: 11000,
    display: 'flex',
    flexDirection: 'column',
    borderLeft: '1px solid #e5e7eb',
    animation: 'slideInRight 0.25s ease-out'
  };

  const backdropStyles: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    backdropFilter: 'blur(4px)',
    zIndex: 10999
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

  const subSidebarStyles: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    right: 0,
    width: '460px',
    height: '100vh',
    backgroundColor: '#ffffff',
    boxShadow: '-4px 0 15px rgba(0, 0, 0, 0.1)',
    zIndex: 12001,
    display: 'flex',
    flexDirection: 'column',
    borderLeft: '1px solid #e5e7eb',
    animation: 'slideInRight 0.25s ease-out'
  };

  return (
    <>
      <div style={backdropStyles} onClick={onClose} />
      <div style={sidebarStyles}>
        <div style={{
          padding: '1.25rem 1.5rem',
          borderBottom: '1px solid #f3f4f6',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: '#ffffff',
          color: '#1f2937'
        }}>
          <div style={orgDrawerStyles.headerGroup}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              backgroundColor: '#eff6ff',
              color: '#3b82f6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(59, 130, 246, 0.08)'
            }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
              </svg>
            </div>
            <div>
              <h3 style={orgDrawerStyles.headerTitleDesktop}>Add Organisation</h3>
              <span style={orgDrawerStyles.headerSub}>Configure organization profile</span>
            </div>
          </div>
          <button onClick={onClose} style={orgDrawerStyles.closeBtn}>&times;</button>
        </div>

        <form onSubmit={handleSubmitOrg} style={orgDrawerStyles.formBodyDesktop}>
          <div style={orgDrawerStyles.rowGap1}>
            <div style={orgDrawerStyles.flex1}>
              <label style={orgDrawerStyles.fieldLabel}>Name</label>
              <Input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flex: 1, paddingTop: '1.25rem', overflow: 'hidden' }}>
              <div style={{ width: '45px', height: '45px', borderRadius: '8px', border: '2px dashed #cbd5e1', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', backgroundColor: '#f8fafc', flexShrink: 0 }}>
                {formData.logo ? (
                  <img src={formData.logo} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <span style={{ fontSize: '0.65rem', color: '#64748b', textAlign: 'center' }}>No Logo</span>
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.15rem', whiteSpace: 'nowrap' }}>Organisation Logo</label>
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
                  style={{ fontSize: '0.75rem', width: '100%', overflow: 'hidden' }}
                />
            </div>
          </div>
        </div>

          <div style={orgDrawerStyles.rowGap1}>
            <div style={orgDrawerStyles.flex1}>
              <label style={orgDrawerStyles.fieldLabel}>Organisation Code</label>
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
            <div style={orgDrawerStyles.flex1}></div>
          </div>

           <div style={orgDrawerStyles.rowGap1}>
             <div style={orgDrawerStyles.flex1}>
               <label style={orgDrawerStyles.fieldLabel}>Constitution</label>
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
               <label style={orgDrawerStyles.fieldLabel}>Price Level</label>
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
           </div>

          <div style={orgDrawerStyles.rowGap1}>
            <div style={orgDrawerStyles.flex1}>
              <label style={orgDrawerStyles.fieldLabel}>Group</label>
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
              <label style={orgDrawerStyles.fieldLabel}>Industry</label>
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

          <div style={orgDrawerStyles.rowGap1}>
            <div style={orgDrawerStyles.flex1}>
              <label style={orgDrawerStyles.fieldLabel}>Categories</label>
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
              <label style={orgDrawerStyles.fieldLabel}>Type</label>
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

          <div style={orgDrawerStyles.rowGap1}>
            <div style={orgDrawerStyles.flex1}>
              <label style={orgDrawerStyles.fieldLabel}>Business Categories</label>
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
            <div style={orgDrawerStyles.flex1}>
              <label style={orgDrawerStyles.fieldLabel}>Status</label>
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

          <div style={orgDrawerStyles.rowGap1}>
            <div style={orgDrawerStyles.flex1}>
              <label style={orgDrawerStyles.fieldLabel}>Remark</label>
              <Input value={formData.remark} onChange={e => setFormData({ ...formData, remark: e.target.value })} />
            </div>
          </div>

          <div style={orgDrawerStyles.sectionDivider}>
            <h4 style={orgDrawerStyles.sectionTitle}>Primary Contact Details</h4>
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
              <div style={orgDrawerStyles.flex1}>
                <label style={orgDrawerStyles.fieldLabel}>Contact Name</label>
                <Input value={formData.primary_contact_name} onChange={e => setFormData({ ...formData, primary_contact_name: e.target.value })} />
              </div>
              <div style={orgDrawerStyles.flex1}>
                <label style={orgDrawerStyles.fieldLabel}>Designation</label>
                <Input value={formData.primary_contact_designation} onChange={e => setFormData({ ...formData, primary_contact_designation: e.target.value })} />
              </div>
            </div>
            <div style={orgDrawerStyles.rowGap1}>
              <div style={orgDrawerStyles.flex1}>
                <label style={orgDrawerStyles.fieldLabel}>Email</label>
                <Input type="email" value={formData.primary_contact_email} onChange={e => setFormData({ ...formData, primary_contact_email: e.target.value })} />
              </div>
              <div style={orgDrawerStyles.flex1}>
                <label style={orgDrawerStyles.fieldLabel}>Phone</label>
                <Input value={formData.primary_contact_phone} onChange={e => setFormData({ ...formData, primary_contact_phone: e.target.value })} />
              </div>
            </div>
          </div>

          {/* Addresses Section */}
          <div style={orgDrawerStyles.sectionDivider}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h4 style={orgDrawerStyles.sectionTitleNoMargin}>Addresses</h4>
              <Button
                variant="primary"
                type="button"
                onClick={() => {
                  setFormData({
                    ...formData,
                    addresses: [
                      ...formData.addresses,
                      { type: 'BILLING', address_line1: '', address_line2: '', district: '', city: '', state: '', postal_code: '', country: 'India', is_default: false }
                    ]
                  });
                }}
              >
                + Add Address
              </Button>
            </div>

            <div style={orgDrawerStyles.addressListCol}>
              {formData.addresses.map((addr: any, idx: number) => (
                <div key={idx} style={{ padding: '1rem', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={orgDrawerStyles.sectionHeaderRow}>
                    <div style={{ flex: 1, maxWidth: '200px' }}>
                      <Select
                        value={addr.type}
                        onChange={(val) => {
                          const updated = [...formData.addresses];
                          updated[idx].type = val as string;
                          setFormData({ ...formData, addresses: updated });
                        }}
                        placeholder="Address Type"
                        options={addressTypes.map(t => ({ value: t.name, label: t.name }))}
                        onCreateOption={(search) => {
                          triggerCreateMaster('address-types', 'Address Type', (newId) => {
                            fetchPicklist('/contacts/address-types', { owner_entity: 'ORGANISATION' }).then((res: any) => {
                              const list = res.data || [];
                              const found = list.find((a: any) => a.id === newId);
                              if (found) {
                                const updated = [...formData.addresses];
                                updated[idx].type = found.name;
                                setFormData({ ...formData, addresses: updated });
                              }
                            });
                          });
                        }}
                        createOptionText={(search) => search ? `Create "${search}"` : 'Create new type'}
                      />
                    </div>
                    <div style={orgDrawerStyles.headerGroup}>
                      <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.75rem', fontWeight: 600 }}>
                        <input
                          type="checkbox"
                          checked={addr.is_default}
                           onChange={(e) => {
                             const updated = formData.addresses.map((a: any, i: number) => ({
                               ...a,
                               is_default: i === idx ? e.target.checked : (e.target.checked ? false : a.is_default)
                             }));
                             setFormData({ ...formData, addresses: updated });
                           }}
                        />
                        Default
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const updated = formData.addresses.filter((_: any, i: number) => i !== idx);
                          setFormData({ ...formData, addresses: updated });
                        }}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#ef4444',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: '4px',
                          borderRadius: '4px',
                          transition: 'background-color 0.15s ease'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fee2e2'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                        title="Remove Address"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="18" y1="6" x2="6" y2="18" />
                          <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  <Input
                    placeholder="Address Line 1"
                    value={addr.address_line1}
                    onChange={e => {
                      const updated = [...formData.addresses];
                      updated[idx].address_line1 = e.target.value;
                      setFormData({ ...formData, addresses: updated });
                    }}
                    required
                  />
                  <Input
                    placeholder="Address Line 2"
                    value={addr.address_line2}
                    onChange={e => {
                      const updated = [...formData.addresses];
                      updated[idx].address_line2 = e.target.value;
                      setFormData({ ...formData, addresses: updated });
                    }}
                  />
                  <div style={orgDrawerStyles.grid2}>
                    <Input
                      placeholder="Pincode"
                      value={addr.postal_code}
                      maxLength={6}
                      onChange={e => {
                        const pin = e.target.value.replace(/\D/g, '').slice(0, 6);
                        const updated = [...formData.addresses];
                        updated[idx].postal_code = pin;
                        setFormData({ ...formData, addresses: updated });
                        if (pin.length === 6) {
                          fetchPostalCodeDetails(pin).then(details => {
                            if (details) {
                              setFormData((prev: any) => {
                                const addrs = [...prev.addresses];
                                if (addrs[idx]) {
                                  if (details.districts && details.districts.length > 0) {
                                    addrs[idx].district = details.districts[0];
                                  } else if (details.city) {
                                    addrs[idx].district = details.city;
                                  }
                                  if (details.city) addrs[idx].city = details.city;
                                  if (details.state) addrs[idx].state = details.state;
                                  if (!addrs[idx].country) addrs[idx].country = 'India';
                                }
                                return { ...prev, addresses: addrs };
                              });
                            }
                          });
                        }
                      }}
                      required
                    />
                    <div style={orgDrawerStyles.minWidth0}>
                      <Select
                        placeholder="State"
                        options={INDIAN_STATES_OPTIONS}
                        value={addr.state}
                        onChange={val => {
                          const updated = [...formData.addresses];
                          updated[idx].state = Array.isArray(val) ? val[0] : val;
                          setFormData({ ...formData, addresses: updated });
                        }}
                        onCreateOption={newVal => {
                          const updated = [...formData.addresses];
                          updated[idx].state = newVal.trim();
                          setFormData({ ...formData, addresses: updated });
                        }}
                        createOptionText={term => `Use: "${term}"`}
                      />
                    </div>
                  </div>
                  <div style={orgDrawerStyles.grid3}>
                    <Input
                      placeholder="District"
                      value={addr.district || ''}
                      onChange={e => {
                        const updated = [...formData.addresses];
                        updated[idx].district = e.target.value;
                        setFormData({ ...formData, addresses: updated });
                      }}
                    />
                    <Input
                      placeholder="City"
                      value={addr.city}
                      onChange={e => {
                        const updated = [...formData.addresses];
                        updated[idx].city = e.target.value;
                        setFormData({ ...formData, addresses: updated });
                      }}
                      required
                    />
                    <Input
                      placeholder="Country"
                      value={addr.country || 'India'}
                      onChange={e => {
                        const updated = [...formData.addresses];
                        updated[idx].country = e.target.value;
                        setFormData({ ...formData, addresses: updated });
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Documents Section */}
          <div style={orgDrawerStyles.sectionDivider}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h4 style={orgDrawerStyles.sectionTitleNoMargin}>Required & Custom Documents</h4>
              <Button
                variant="primary"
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
                <div key={idx} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-end', padding: '0.75rem', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <div style={orgDrawerStyles.flex15}>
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
                          fetchPicklist('/contacts/document-types', { owner_entity: 'ORGANISATION' }).then((res: any) => {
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
                  <div style={orgDrawerStyles.flex15}>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Number / Code</label>
                    <Input
                      value={doc.number}
                      onChange={e => {
                        const updatedDocs = [...formData.documents];
                        updatedDocs[idx].number = e.target.value;
                        setFormData({ ...formData, documents: updatedDocs });
                      }}
                      placeholder="e.g. GSTIN1234"
                    />
                  </div>
                  <div style={orgDrawerStyles.flex2}>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Upload Document</label>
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
                      style={{ fontSize: '0.8rem' }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const updatedDocs = formData.documents.filter((_: any, i: number) => i !== idx);
                      setFormData({ ...formData, documents: updatedDocs });
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#ef4444',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '4px',
                      borderRadius: '4px',
                      transition: 'background-color 0.15s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fee2e2'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    title="Remove Document"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', borderTop: '1px solid #e2e8f0', paddingTop: '1.25rem', marginTop: 'auto' }}>
            <Button variant="danger" onClick={onClose} type="button">Cancel</Button>
            <Button variant="primary" type="submit" disabled={loading || codeExists}>Register</Button>
          </div>
        </form>
      </div>

      {masterCreateConfig?.isOpen && (
        <ContactsQuickMasterModal
          isOpen={masterCreateConfig.isOpen}
          onClose={() => setMasterCreateConfig(null)}
          title={`New ${masterCreateConfig.label}`}
          endpoint={
            masterCreateConfig.type.startsWith('/')
              ? masterCreateConfig.type
              : `/contacts/${masterCreateConfig.type}`
          }
          initialName={masterCreateConfig.name || ''}
          masterType={masterCreateConfig.type}
          masterTabUrl={`/#/contacts-masters?tab=${masterCreateConfig.type}`}
          extraPayload={
            masterCreateConfig.type === 'document-types' || masterCreateConfig.type === 'address-types'
              ? { owner_entity: 'ORGANISATION' }
              : {}
          }
          onSuccess={async (newItem) => {
            masterCreateConfig.onSuccess(newItem.id || newItem.name);
            setMasterCreateConfig(null);
          }}
        />
      )}
    </>
  );
};
