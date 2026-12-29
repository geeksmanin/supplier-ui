import React from 'react';
import { Building2, Plus, ShieldCheck } from 'lucide-react';
import { Button, Input } from '@geeksman/core-ui';
import { EntityAttachmentsField } from './EntityAttachmentsField';
import { GRN_MEDIA_FOLDER } from '../utils/entityAttachments';

export const cardStyle: React.CSSProperties = {
  backgroundColor: '#ffffff',
  borderRadius: '10px',
  border: '1px solid #e2e8f0',
  padding: '0.85rem 1.15rem',
  boxShadow: '0 1px 2px rgba(0, 0, 0, 0.03)',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.75rem',
  width: '100%',
  boxSizing: 'border-box',
};

export const sectionTitleStyle: React.CSSProperties = {
  fontSize: '0.85rem',
  fontWeight: 700,
  color: '#0f172a',
  display: 'flex',
  alignItems: 'center',
  gap: '0.45rem',
  borderBottom: '1px solid #f1f5f9',
  paddingBottom: '0.45rem',
  letterSpacing: '0.01em',
  textTransform: 'uppercase',
};

export const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '0.75rem',
  fontWeight: 600,
  color: '#475569',
  marginBottom: '0.25rem',
};

interface GRNCreateVendorAndAttachmentsProps {
  sourceMode: string;
  showNewSupplierForm: boolean;
  setShowNewSupplierForm: (val: boolean) => void;
  newSupplierName: string;
  setNewSupplierName: (val: string) => void;
  newSupplierCode: string;
  setNewSupplierCode: (val: string) => void;
  newSupplierPhone: string;
  setNewSupplierPhone: (val: string) => void;
  creatingSupplier: boolean;
  handleCreateSupplier: (e?: any) => void;
  attachmentUrls: string[];
  handleAttachmentChange: (urls: string[]) => void;
  syncingAttachments: boolean;
  cardStyle: React.CSSProperties;
  sectionTitleStyle: React.CSSProperties;
  grid3Style: React.CSSProperties;
  labelStyle: React.CSSProperties;
}

export const GRNCreateVendorAndAttachments: React.FC<GRNCreateVendorAndAttachmentsProps> = ({
  sourceMode,
  showNewSupplierForm,
  setShowNewSupplierForm,
  newSupplierName,
  setNewSupplierName,
  newSupplierCode,
  setNewSupplierCode,
  newSupplierPhone,
  setNewSupplierPhone,
  creatingSupplier,
  handleCreateSupplier,
  attachmentUrls,
  handleAttachmentChange,
  syncingAttachments,
  cardStyle,
  sectionTitleStyle,
  grid3Style,
  labelStyle,
}) => (
  <>
    {sourceMode === 'supplier' && (
      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={sectionTitleStyle}>
            <Building2 size={15} color="#7c3aed" />
            3. Vendor Master Details
          </div>
          <Button
            type="button"
            variant="secondary"
            onClick={() => setShowNewSupplierForm(!showNewSupplierForm)}
            style={{ fontSize: '0.75rem', padding: '0.25rem 0.55rem' }}
          >
            <Plus size={12} /> {showNewSupplierForm ? 'Close Quick Create' : '+ Quick Create Vendor'}
          </Button>
        </div>

        {showNewSupplierForm && (
          <div style={{ backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <div style={grid3Style}>
              <div>
                <label style={labelStyle}>New Vendor Name *</label>
                <Input value={newSupplierName} onChange={(e) => setNewSupplierName(e.target.value)} placeholder="e.g. Apex Industrial Supplies" />
              </div>
              <div>
                <label style={labelStyle}>Vendor Code (Optional)</label>
                <Input value={newSupplierCode} onChange={(e) => setNewSupplierCode(e.target.value)} placeholder="Auto-generated if blank" />
              </div>
              <div>
                <label style={labelStyle}>Phone Number</label>
                <Input value={newSupplierPhone} onChange={(e) => setNewSupplierPhone(e.target.value)} placeholder="10-digit mobile number" />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <Button type="button" variant="secondary" onClick={() => setShowNewSupplierForm(false)} style={{ fontSize: '0.75rem' }}>Cancel</Button>
              <Button type="button" variant="primary" onClick={handleCreateSupplier} disabled={creatingSupplier || !newSupplierName.trim()} style={{ fontSize: '0.75rem' }}>
                {creatingSupplier ? 'Creating...' : 'Save & Select Vendor'}
              </Button>
            </div>
          </div>
        )}
      </div>
    )}

    <div style={cardStyle}>
      <div style={sectionTitleStyle}>
        <ShieldCheck size={15} color="#059669" />
        4. Delivery Challans, Invoices & Scans
      </div>
      <p style={{ margin: 0, fontSize: '0.75rem', color: '#64748b' }}>
        Upload photos of physical LR challans, vendor tax invoices, and package condition scans.
      </p>
      <EntityAttachmentsField
        folder={GRN_MEDIA_FOLDER}
        value={attachmentUrls}
        onChange={handleAttachmentChange}
        syncing={syncingAttachments}
        label="GRN Attachments & Challan Scans"
      />
    </div>
  </>
);
