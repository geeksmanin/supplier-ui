import React from 'react';
import { Button, SelectOption } from '@geeksman/core-ui';
import {
  GRN,
  ItemFormData,
  CatalogueVariant,
  BatchOption,
  VariantPacking,
  NullableInt,
  GRN_STATUS_COMPLETED,
  GRN_STATUS_PENDING_APPROVAL,
  GRN_STATUS_DRAFT,
  GRN_STATUS_CANCELLED,
  SOURCE_ENTITY_TYPE_PURCHASE_ORDER,
  formatNullableStringLocal
} from './GRNListTypes';
import { GRNItemFormMobile } from './GRNItemForm.mobile';
import { GRNReceiptItemsListMobile } from './GRNReceiptItemsList.mobile';
import { EntityAttachmentsField } from './EntityAttachmentsField';
import { GRN_MEDIA_FOLDER } from '../utils/entityAttachments';

export interface GRNDetailDrawerProps {
  activeGrn: GRN;
  closeSidebar: () => void;
  itemForm: ItemFormData;
  setItemForm: React.Dispatch<React.SetStateAction<ItemFormData>>;
  handleAddItem: (e: React.FormEvent) => void;
  addingItem: boolean;
  locations: SelectOption[];
  variantsList: CatalogueVariant[];
  variantBatches: BatchOption[];
  itemPackings: VariantPacking[];
  selectedPackingKey: string;
  updateSelectedPacking: (key: string) => void;
  computedFinalQuantity: number;
  quantityLabelSuffix: string;
  handleVariantChange: (vId: string) => void;
  handleCreateBatchOnTheFly: (searchTerm: string) => Promise<void>;
  setVariantSearch: (val: string) => void;
  resolveVariantName: (vId: string) => string;
  resolveBatchName: (vId: string, bId: NullableInt) => string;
  resolveLocLabel: (locId: string) => string;
  handleCompleteGRN: (id: number) => void;
  handleSubmitGRN: (id: number) => void;
  completingId: number | null;
  attachmentUrls: string[];
  handleAttachmentChange: (urls: string[]) => void | Promise<void>;
  syncingAttachments: boolean;
}

export const GRNDetailDrawerMobile: React.FC<GRNDetailDrawerProps> = ({
  activeGrn,
  closeSidebar,
  itemForm,
  setItemForm,
  handleAddItem,
  addingItem,
  locations,
  variantsList,
  variantBatches,
  itemPackings,
  selectedPackingKey,
  updateSelectedPacking,
  computedFinalQuantity,
  quantityLabelSuffix,
  handleVariantChange,
  handleCreateBatchOnTheFly,
  setVariantSearch,
  resolveVariantName,
  resolveBatchName,
  resolveLocLabel,
  handleCompleteGRN,
  handleSubmitGRN,
  completingId,
  attachmentUrls,
  handleAttachmentChange,
  syncingAttachments,
}) => {
  const isDraftActive = activeGrn.status === GRN_STATUS_DRAFT;
  const isPendingApprovalActive = activeGrn.status === GRN_STATUS_PENDING_APPROVAL;
  const isLocked = activeGrn.status === GRN_STATUS_COMPLETED || activeGrn.status === GRN_STATUS_CANCELLED;

  const resolveSourceLabel = (row: GRN): string => {
    if (row.source_document) {
      const type = row.source_document.entity_type === SOURCE_ENTITY_TYPE_PURCHASE_ORDER ? 'PO' : 'Transfer';
      return `${type}: ${row.source_document.display_entity_id || row.source_document.entity_id}`;
    }
    return row.supplier_name ? `Supplier: ${formatNullableStringLocal(row.supplier_name)}` : 'Direct Receipt';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
      <div style={{ padding: '1rem 1.5rem', backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 700, color: '#1f2937' }}>
              {activeGrn.grn_number}
            </h3>
            <span style={{
              display: 'inline-block',
              marginTop: '0.5rem',
              padding: '2px 10px',
              borderRadius: '999px',
              fontSize: '0.75rem',
              fontWeight: 600,
              backgroundColor: activeGrn.status === GRN_STATUS_COMPLETED ? '#dcfce7' : activeGrn.status === GRN_STATUS_PENDING_APPROVAL ? '#fef9c3' : '#e0f2fe',
              color: activeGrn.status === GRN_STATUS_COMPLETED ? '#16a34a' : activeGrn.status === GRN_STATUS_PENDING_APPROVAL ? '#ca8a04' : '#0284c7',
              textTransform: 'uppercase'
            }}>
              {activeGrn.status}
            </span>
          </div>
          <button type="button" onClick={closeSidebar} style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#f3f4f6', border: 'none', cursor: 'pointer', color: '#4b5563', fontSize: '1rem', fontWeight: 'bold' }}>&times;</button>
        </div>

        <div style={{ marginTop: '0.75rem', fontSize: '0.85rem', color: '#4b5563' }}>
          <strong>Source:</strong> {resolveSourceLabel(activeGrn)}
        </div>
      </div>

      <div style={{
        padding: '1.5rem',
        flex: 1,
        minHeight: 0,
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.25rem',
        paddingBottom: '1rem'
      }}>
        <GRNReceiptItemsListMobile
          items={activeGrn.items}
          resolveVariantName={resolveVariantName}
          resolveBatchName={resolveBatchName}
          resolveLocLabel={resolveLocLabel}
        />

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
            Attachments
          </div>
          <EntityAttachmentsField
            folder={GRN_MEDIA_FOLDER}
            label="Upload GRN documents / scans"
            value={attachmentUrls}
            onChange={(urls) => { void handleAttachmentChange(urls); }}
            syncing={syncingAttachments}
            disabled={isLocked}
          />
        </div>

        {isDraftActive && (
          <GRNItemFormMobile
            itemForm={itemForm}
            setItemForm={setItemForm}
            handleAddItem={handleAddItem}
            addingItem={addingItem}
            locations={locations}
            variantsList={variantsList}
            variantBatches={variantBatches}
            itemPackings={itemPackings}
            selectedPackingKey={selectedPackingKey}
            updateSelectedPacking={updateSelectedPacking}
            computedFinalQuantity={computedFinalQuantity}
            quantityLabelSuffix={quantityLabelSuffix}
            handleVariantChange={handleVariantChange}
            handleCreateBatchOnTheFly={handleCreateBatchOnTheFly}
            setVariantSearch={setVariantSearch}
          />
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', padding: '1.25rem 1.5rem', borderTop: '1px solid #e2e8f0' }}>
        <Button variant="secondary" onClick={closeSidebar}>Close</Button>
        {isDraftActive && (activeGrn.items?.length || 0) > 0 && (
          <Button variant="primary" onClick={() => handleSubmitGRN(activeGrn.id)} disabled={completingId === activeGrn.id}>
            {completingId === activeGrn.id ? 'Submitting...' : 'Submit Approval'}
          </Button>
        )}
        {isPendingApprovalActive && (
          <Button variant="primary" onClick={() => handleCompleteGRN(activeGrn.id)} disabled={completingId === activeGrn.id}>
            {completingId === activeGrn.id ? 'Approving...' : 'Approve'}
          </Button>
        )}
      </div>
    </div>
  );
};
