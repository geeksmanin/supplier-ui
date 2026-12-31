import React from 'react';
import { Button, Input, Select, INDIAN_STATES_OPTIONS } from '@geeksman/core-ui';
import { orgDrawerStyles } from './OrganisationCreateDrawer.styles';

interface MobileSectionsProps {
  formData: any;
  setFormData: (val: any) => void;
  documentTypes: any[];
  onAddressPinChange: (addressKey: 'billing_address' | 'shipping_address', rawPin: string) => void;
  onDocFileChange: (idx: number, file: File | null) => void;
  onCreateDocumentTypeForRow: (idx: number) => void;
}

export const OrganisationCreateDrawerMobileSections: React.FC<MobileSectionsProps> = ({
  formData,
  setFormData,
  documentTypes,
  onAddressPinChange,
  onDocFileChange,
  onCreateDocumentTypeForRow,
}) => (
  <>
    <div style={orgDrawerStyles.sectionDivider}>
      <h4 style={orgDrawerStyles.sectionTitleMobile}>Addresses</h4>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '1rem' }}>
        <div>
          <h5 style={{ margin: '0 0 0.5rem 0', color: '#475569', fontWeight: 600, fontSize: '0.8rem' }}>Billing Address</h5>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <Input
              placeholder="Address Line 1"
              value={formData.billing_address?.address_line1 || ''}
              onChange={(e) => setFormData({ ...formData, billing_address: { ...formData.billing_address, address_line1: e.target.value } })}
            />
            <Input
              placeholder="Address Line 2"
              value={formData.billing_address?.address_line2 || ''}
              onChange={(e) => setFormData({ ...formData, billing_address: { ...formData.billing_address, address_line2: e.target.value } })}
            />
            <div style={orgDrawerStyles.grid2}>
              <Input
                placeholder="Pincode"
                value={formData.billing_address?.postal_code || ''}
                maxLength={6}
                onChange={(e) => onAddressPinChange('billing_address', e.target.value)}
              />
              <div style={orgDrawerStyles.minWidth0}>
                <Select
                  placeholder="State"
                  options={INDIAN_STATES_OPTIONS}
                  value={formData.billing_address?.state || ''}
                  onChange={(val) => setFormData({ ...formData, billing_address: { ...formData.billing_address, state: Array.isArray(val) ? val[0] : val } })}
                  onCreateOption={(newVal) => setFormData({ ...formData, billing_address: { ...formData.billing_address, state: newVal.trim() } })}
                  createOptionText={(term) => `Use: "${term}"`}
                />
              </div>
            </div>
            <div style={orgDrawerStyles.grid2}>
              <Input
                placeholder="District"
                value={formData.billing_address?.district || ''}
                onChange={(e) => setFormData({ ...formData, billing_address: { ...formData.billing_address, district: e.target.value } })}
              />
              <Input
                placeholder="City"
                value={formData.billing_address?.city || ''}
                onChange={(e) => setFormData({ ...formData, billing_address: { ...formData.billing_address, city: e.target.value } })}
              />
            </div>
            <div style={{ marginTop: '0.5rem' }}>
              <Input
                placeholder="Country"
                value={formData.billing_address?.country || 'India'}
                onChange={(e) => setFormData({ ...formData, billing_address: { ...formData.billing_address, country: e.target.value } })}
              />
            </div>
          </div>
        </div>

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
            <Input
              placeholder="Address Line 1"
              value={formData.shipping_address?.address_line1 || ''}
              onChange={(e) => setFormData({ ...formData, shipping_address: { ...formData.shipping_address, address_line1: e.target.value } })}
            />
            <Input
              placeholder="Address Line 2"
              value={formData.shipping_address?.address_line2 || ''}
              onChange={(e) => setFormData({ ...formData, shipping_address: { ...formData.shipping_address, address_line2: e.target.value } })}
            />
            <div style={orgDrawerStyles.grid2}>
              <Input
                placeholder="Pincode"
                value={formData.shipping_address?.postal_code || ''}
                maxLength={6}
                onChange={(e) => onAddressPinChange('shipping_address', e.target.value)}
              />
              <div style={orgDrawerStyles.minWidth0}>
                <Select
                  placeholder="State"
                  options={INDIAN_STATES_OPTIONS}
                  value={formData.shipping_address?.state || ''}
                  onChange={(val) => setFormData({ ...formData, shipping_address: { ...formData.shipping_address, state: Array.isArray(val) ? val[0] : val } })}
                  onCreateOption={(newVal) => setFormData({ ...formData, shipping_address: { ...formData.shipping_address, state: newVal.trim() } })}
                  createOptionText={(term) => `Use: "${term}"`}
                />
              </div>
            </div>
            <div style={orgDrawerStyles.grid2}>
              <Input
                placeholder="District"
                value={formData.shipping_address?.district || ''}
                onChange={(e) => setFormData({ ...formData, shipping_address: { ...formData.shipping_address, district: e.target.value } })}
              />
              <Input
                placeholder="City"
                value={formData.shipping_address?.city || ''}
                onChange={(e) => setFormData({ ...formData, shipping_address: { ...formData.shipping_address, city: e.target.value } })}
              />
            </div>
            <div style={{ marginTop: '0.5rem' }}>
              <Input
                placeholder="Country"
                value={formData.shipping_address?.country || 'India'}
                onChange={(e) => setFormData({ ...formData, shipping_address: { ...formData.shipping_address, country: e.target.value } })}
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <div style={orgDrawerStyles.sectionDivider}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h4 style={orgDrawerStyles.sectionTitleNoMarginMobile}>Required &amp; Custom Documents</h4>
        <Button
          variant="secondary"
          type="button"
          onClick={() => {
            setFormData({
              ...formData,
              documents: [...(formData.documents || []), { name: '', document_type: '', file_id: '', number: '' }],
            });
          }}
        >
          + Add Document
        </Button>
      </div>

      <div style={orgDrawerStyles.documentListCol}>
        {(formData.documents || []).map((doc: any, idx: number) => (
          <div key={doc.id || doc.file_id || `doc-${idx}`} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '0.75rem', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', position: 'relative' }}>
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
                  label: `${d.name} ${d.is_mandatory ? '(Mandatory)' : ''}`,
                }))}
                placeholder="Select Type"
                onCreateOption={() => onCreateDocumentTypeForRow(idx)}
                createOptionText={(search) => (search ? `Create "${search}"` : 'Create new document type')}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Doc Number</label>
              <Input
                placeholder="e.g. GSTIN / Reg No"
                value={doc.number}
                onChange={(e) => {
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
                onChange={(e) => onDocFileChange(idx, e.target.files?.[0] || null)}
                style={{ fontSize: '0.75rem' }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  </>
);
