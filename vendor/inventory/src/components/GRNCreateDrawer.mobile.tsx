import React from 'react';
import { Button, Input, Select } from '@geeksman/core-ui';
import {
  HeaderFormData,
  SourceMode,
  SourceEntityType,
  SOURCE_ENTITY_TYPE_PURCHASE_ORDER,
  SOURCE_ENTITY_TYPE_TRANSFER_NOTE
} from './GRNListTypes';
import { EntityAttachmentsField } from './EntityAttachmentsField';
import { GRN_MEDIA_FOLDER } from '../utils/entityAttachments';

export interface GRNCreateDrawerProps {
  sidebarTitle: string;
  closeSidebar: () => void;
  handleCreateHeader: (e: React.FormEvent) => void;
  headerForm: HeaderFormData;
  setHeaderForm: React.Dispatch<React.SetStateAction<HeaderFormData>>;
  showNewSupplierForm: boolean;
  setShowNewSupplierForm: (val: boolean) => void;
  suppliers: any[];
  newSupplierName: string;
  setNewSupplierName: (val: string) => void;
  newSupplierCode: string;
  setNewSupplierCode: (val: string) => void;
  newSupplierPhone: string;
  setNewSupplierPhone: (val: string) => void;
  newSupplierEmail: string;
  setNewSupplierEmail: (val: string) => void;
  handleCreateSupplier: (e: React.MouseEvent) => void;
  creatingSupplier: boolean;
  saving: boolean;
  supplierLookupConfig?: any;
  extraSuppliersMap?: any;
  supplierSelectConfig?: any;
  suppliersMap?: any;
  purchaseOrders?: any[];
  attachmentUrls: string[];
  handleAttachmentChange: (urls: string[]) => void | Promise<void>;
  syncingAttachments: boolean;
}

export const GRNCreateDrawerMobile: React.FC<GRNCreateDrawerProps> = ({
  sidebarTitle,
  closeSidebar,
  handleCreateHeader,
  headerForm,
  setHeaderForm,
  showNewSupplierForm,
  setShowNewSupplierForm,
  suppliers,
  newSupplierName,
  setNewSupplierName,
  newSupplierCode,
  setNewSupplierCode,
  newSupplierPhone,
  setNewSupplierPhone,
  newSupplierEmail,
  setNewSupplierEmail,
  handleCreateSupplier,
  creatingSupplier,
  saving,
  supplierLookupConfig,
  extraSuppliersMap,
  supplierSelectConfig,
  suppliersMap,
  purchaseOrders = [],
  attachmentUrls,
  handleAttachmentChange,
  syncingAttachments,
}) => {
  const stepIndicatorStyle = (active: boolean, done: boolean): React.CSSProperties => ({
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.8rem',
    fontWeight: 700,
    backgroundColor: done ? '#10b981' : active ? '#6366f1' : '#e2e8f0',
    color: done || active ? '#ffffff' : '#64748b',
    flexShrink: 0
  });

  return (
    <form onSubmit={handleCreateHeader} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', padding: '1.5rem', flex: 1, overflowY: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.75rem', marginBottom: '0.5rem' }}>
        <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 700, color: '#1e293b' }}>{sidebarTitle}</h3>
        <button type="button" onClick={closeSidebar} style={{ border: 'none', background: 'none', fontSize: '1.25rem', color: '#64748b', cursor: 'pointer' }}>&times;</button>
      </div>

      <div style={{ display: 'flex', gap: '2rem', marginBottom: '0.5rem', backgroundColor: '#f8fafc', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={stepIndicatorStyle(true, false)}>1</div>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#475569' }}>Basic details</span>
        </div>
        <div style={{ flex: 1, borderTop: '2px solid #cbd5e1', alignSelf: 'center' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', opacity: 0.5 }}>
          <div style={stepIndicatorStyle(false, false)}>2</div>
          <span style={{ fontSize: '0.8rem', fontWeight: 500, color: '#64748b' }}>Add items</span>
        </div>
      </div>

      <div>
        <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: '#334155', marginBottom: '0.375rem' }}>GRN Number (optional)</label>
        <Input
          value={headerForm.grn_number}
          onChange={(e) => setHeaderForm({ ...headerForm, grn_number: e.target.value })}
          placeholder="Leave blank to auto-generate"
        />
      </div>

      <div>
        <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: '#334155', marginBottom: '0.375rem' }}>Receipt Source</label>
        <Select
          value={headerForm.source_mode}
          onChange={(val) => setHeaderForm({ ...headerForm, source_mode: val as SourceMode })}
          options={[
            { value: 'document', label: 'Reference Document' },
            { value: 'supplier', label: 'Supplier' }
          ]}
        />
      </div>

      {headerForm.source_mode === 'document' ? (
        <>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: '#334155', marginBottom: '0.375rem' }}>Document Type</label>
            <Select
              value={headerForm.source_document.entity_type}
              onChange={(val) => setHeaderForm({
                ...headerForm,
                source_document: {
                  entity_type: val as SourceEntityType,
                  entity_id: '',
                  display_entity_id: ''
                }
              })}
              options={[
                { value: SOURCE_ENTITY_TYPE_PURCHASE_ORDER, label: 'Purchase Order' },
                { value: SOURCE_ENTITY_TYPE_TRANSFER_NOTE, label: 'Transfer Note' }
              ]}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: '#334155', marginBottom: '0.375rem' }}>
              {headerForm.source_document.entity_type === SOURCE_ENTITY_TYPE_PURCHASE_ORDER ? 'Purchase Order *' : 'Display Document ID'}
            </label>
            {headerForm.source_document.entity_type === SOURCE_ENTITY_TYPE_PURCHASE_ORDER ? (
              <Select
                value={headerForm.source_document.entity_id}
                onChange={(val) => {
                  const poId = String(Array.isArray(val) ? val[0] : val || '');
                  const selected = purchaseOrders.find((p) => String(p.id) === poId);
                  setHeaderForm({
                    ...headerForm,
                    source_document: {
                      ...headerForm.source_document,
                      entity_id: poId,
                      display_entity_id: selected?.purchase_order_number || poId
                    }
                  });
                }}
                options={purchaseOrders.map((p) => ({
                  value: String(p.id),
                  label: `${p.purchase_order_number || `PO #${p.id}`} (${p.status || ''})`
                }))}
                placeholder="Select purchase order..."
                clearable
              />
            ) : (
              <Input
                value={headerForm.source_document.display_entity_id}
                onChange={(e) => setHeaderForm({
                  ...headerForm,
                  source_document: {
                    ...headerForm.source_document,
                    display_entity_id: e.target.value,
                    entity_id: e.target.value
                  }
                })}
                placeholder="e.g. TN-10023"
                required
              />
            )}
          </div>
        </>
      ) : (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.375rem' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: '#334155' }}>Supplier Name</label>
            <button
              type="button"
              onClick={() => setShowNewSupplierForm(!showNewSupplierForm)}
              style={{
                background: 'none',
                border: 'none',
                color: '#4f46e5',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              {showNewSupplierForm ? 'Cancel New Supplier' : '+ Create Supplier inline'}
            </button>
          </div>

          {!showNewSupplierForm ? (
             <Select
               value={headerForm.supplier_id}
               onChange={(val) => {
                 const selectedId = String(val);
                 const selectedObj = suppliers.find(s => String(s.id) === selectedId) || (extraSuppliersMap ? extraSuppliersMap[selectedId] : null);
                 setHeaderForm({
                   ...headerForm,
                   supplier_id: selectedId,
                   supplier_name: selectedObj ? (selectedObj.display_name || selectedObj.name || '') : ''
                 });
               }}
               async={supplierSelectConfig || supplierLookupConfig}
               options={suppliers.map(s => ({
                 value: String(s.id),
                 label: `${s.display_name || s.name || ''} (${s.code || ''})`
               }))}
               placeholder="Select a Supplier..."
             />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '1rem', border: '1px dashed #cbd5e1', borderRadius: '8px', backgroundColor: '#f8fafc' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Display Name *</label>
                <Input
                  value={newSupplierName}
                  onChange={(e) => setNewSupplierName(e.target.value)}
                  placeholder="e.g. Acme Corp"
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Supplier Code (optional)</label>
                <Input
                  value={newSupplierCode}
                  onChange={(e) => setNewSupplierCode(e.target.value)}
                  placeholder="Leave blank for auto SUPP-code"
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Phone</label>
                <Input
                  value={newSupplierPhone}
                  onChange={(e) => setNewSupplierPhone(e.target.value)}
                  placeholder="Phone number"
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Email</label>
                <Input
                  type="email"
                  value={newSupplierEmail}
                  onChange={(e) => setNewSupplierEmail(e.target.value)}
                  placeholder="Email address"
                />
              </div>
              <Button
                variant="secondary"
                type="button"
                onClick={handleCreateSupplier}
                disabled={creatingSupplier}
              >
                {creatingSupplier ? 'Creating...' : 'Save & Select Supplier'}
              </Button>
            </div>
          )}
        </div>
      )}

      <div style={{
        backgroundColor: '#fff',
        padding: '1rem',
        border: '1px solid #e2e8f0',
        borderRadius: '12px'
      }}>
        <div style={{
          fontSize: '0.75rem',
          fontWeight: 600,
          color: '#64748b',
          textTransform: 'uppercase',
          marginBottom: '0.5rem'
        }}>
          Attachments (optional)
        </div>
        <EntityAttachmentsField
          folder={GRN_MEDIA_FOLDER}
          label="Upload GRN documents / scans"
          value={attachmentUrls}
          onChange={(urls) => { void handleAttachmentChange(urls); }}
          syncing={syncingAttachments}
          showNudge
          nudgeMessage="Add delivery challans, invoices, or photos before creating the GRN."
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: 'auto', borderTop: '1px solid #e2e8f0', paddingTop: '1.25rem' }}>
        <Button variant="secondary" type="button" onClick={closeSidebar} disabled={saving}>Cancel</Button>
        <Button variant="primary" type="submit" disabled={saving}>
          {saving ? 'Creating...' : 'Create GRN'}
        </Button>
      </div>
    </form>
  );
};
