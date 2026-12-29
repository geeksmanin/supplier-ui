import React from 'react';
import { Button, Input, Select, WrongIcon, INDIAN_STATES_OPTIONS } from '@geeksman/core-ui';
import { orgDrawerStyles } from './OrganisationCreateDrawer.styles';

export interface OrganisationCreateDrawerSectionsProps {
  formData: any;
  setFormData: (val: any) => void;
  addressTypes: any[];
  documentTypes: any[];
  triggerCreateMaster: (type: string, label: string, onSuccess: (newId: string) => void) => void;
  onRefreshPicklist?: (endpoint: string, params?: any) => Promise<any>;
  onLookupPostalCode?: (pin: string) => Promise<any>;
  onUploadDocument?: (file: File) => Promise<string | null>;
}

export const OrganisationCreateDrawerSections: React.FC<OrganisationCreateDrawerSectionsProps> = ({
  formData,
  setFormData,
  addressTypes,
  documentTypes,
  triggerCreateMaster,
  onRefreshPicklist,
  onLookupPostalCode,
  onUploadDocument,
}) => (
  <>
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
                { type: 'BILLING', address_line1: '', address_line2: '', district: '', city: '', state: '', postal_code: '', country: 'India', is_default: false },
              ],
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
                  options={addressTypes.map((t) => ({ value: t.name, label: t.name }))}
                  onCreateOption={() => {
                    triggerCreateMaster('address-types', 'Address Type', (newId) => {
                      onRefreshPicklist?.('/contacts/address-types', { owner_entity: 'ORGANISATION' }).then((res: any) => {
                        const list = res?.data || [];
                        const found = list.find((a: any) => a.id === newId);
                        if (found) {
                          const updated = [...formData.addresses];
                          updated[idx].type = found.name;
                          setFormData({ ...formData, addresses: updated });
                        }
                      });
                    });
                  }}
                  createOptionText={(search) => (search ? `Create "${search}"` : 'Create new type')}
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
                        is_default: i === idx ? e.target.checked : e.target.checked ? false : a.is_default,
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
                  style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '4px', borderRadius: '4px' }}
                  title="Remove Address"
                >
                  <WrongIcon size={16} strokeWidth={2.5} />
                </button>
              </div>
            </div>

            <Input
              placeholder="Address Line 1"
              value={addr.address_line1}
              onChange={(e) => {
                const updated = [...formData.addresses];
                updated[idx].address_line1 = e.target.value;
                setFormData({ ...formData, addresses: updated });
              }}
              required
            />
            <Input
              placeholder="Address Line 2"
              value={addr.address_line2}
              onChange={(e) => {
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
                onChange={(e) => {
                  const pin = e.target.value.replace(/\D/g, '').slice(0, 6);
                  const updated = [...formData.addresses];
                  updated[idx].postal_code = pin;
                  setFormData({ ...formData, addresses: updated });
                  if (pin.length === 6 && onLookupPostalCode) {
                    onLookupPostalCode(pin).then((details) => {
                      if (details) {
                        setFormData((prev: any) => {
                          const addrs = [...prev.addresses];
                          if (addrs[idx]) {
                            if (details.districts?.length > 0) addrs[idx].district = details.districts[0];
                            else if (details.city) addrs[idx].district = details.city;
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
                  onChange={(val) => {
                    const updated = [...formData.addresses];
                    updated[idx].state = Array.isArray(val) ? val[0] : val;
                    setFormData({ ...formData, addresses: updated });
                  }}
                  onCreateOption={(newVal) => {
                    const updated = [...formData.addresses];
                    updated[idx].state = newVal.trim();
                    setFormData({ ...formData, addresses: updated });
                  }}
                  createOptionText={(term) => `Use: "${term}"`}
                />
              </div>
            </div>
            <div style={orgDrawerStyles.grid3}>
              <Input
                placeholder="District"
                value={addr.district || ''}
                onChange={(e) => {
                  const updated = [...formData.addresses];
                  updated[idx].district = e.target.value;
                  setFormData({ ...formData, addresses: updated });
                }}
              />
              <Input
                placeholder="City"
                value={addr.city}
                onChange={(e) => {
                  const updated = [...formData.addresses];
                  updated[idx].city = e.target.value;
                  setFormData({ ...formData, addresses: updated });
                }}
                required
              />
              <Input
                placeholder="Country"
                value={addr.country || 'India'}
                onChange={(e) => {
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

    <div style={orgDrawerStyles.sectionDivider}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h4 style={orgDrawerStyles.sectionTitleNoMargin}>Required &amp; Custom Documents</h4>
        <Button
          variant="primary"
          type="button"
          onClick={() => {
            setFormData({
              ...formData,
              documents: [...formData.documents, { name: '', document_type: '', file_id: '', number: '' }],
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
                  label: `${d.name} ${d.is_mandatory ? '(Mandatory)' : ''}`,
                }))}
                placeholder="Select Type"
                onCreateOption={() => {
                  triggerCreateMaster('document-types', 'Document Type', (newId) => {
                    onRefreshPicklist?.('/contacts/document-types', { owner_entity: 'ORGANISATION' }).then((res: any) => {
                      const list = res?.data || [];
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
                createOptionText={(search) => (search ? `Create "${search}"` : 'Create new document type')}
              />
            </div>
            <div style={orgDrawerStyles.flex15}>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Number / Code</label>
              <Input
                value={doc.number}
                onChange={(e) => {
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
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file && onUploadDocument) {
                    onUploadDocument(file)
                      .then((uploadedUrl) => {
                        if (uploadedUrl) {
                          const updatedDocs = [...formData.documents];
                          updatedDocs[idx].file_id = uploadedUrl;
                          updatedDocs[idx].file_url = uploadedUrl;
                          setFormData({ ...formData, documents: updatedDocs });
                        }
                      })
                      .catch((err) => console.error('Document upload error:', err));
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
              style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '4px', borderRadius: '4px' }}
              title="Remove Document"
            >
              <WrongIcon size={16} strokeWidth={2.5} />
            </button>
          </div>
        ))}
      </div>
    </div>
  </>
);
