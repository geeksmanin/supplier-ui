import React, { useState } from 'react';
import { Button, BarcodeQRScannerModal } from '@geeksman/core-ui';
import {
  formatNullableString,
  type HeaderFormData,
} from './GRNListTypes';
import { EntityAttachmentsField } from './EntityAttachmentsField';
import type { GRNItemsPageMobileProps } from './GRNItemsPage.types';
import { GRNItemsListMobile } from './GRNItemsList.mobile';
import { GRNItemsAddFormMobile } from './GRNItemsAddForm.mobile';

export type { GRNItemsPageMobileProps } from './GRNItemsPage.types';

const mobileBottomNavClearance = 'calc(92px + env(safe-area-inset-bottom, 0px))';

export const GRNItemsPageMobile: React.FC<GRNItemsPageMobileProps> = (p) => {
  const [showScanner, setShowScanner] = useState(false);

  return (
    <div style={{
      padding: '1rem',
      paddingBottom: mobileBottomNavClearance,
      fontFamily: 'Inter, system-ui, sans-serif',
      background: '#f8fafc',
      minHeight: '100%',
      boxSizing: 'border-box'
    }}>
      <div style={{ marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
            {p.grn.grn_number}
          </h2>
          <span style={{
            padding: '2px 10px', borderRadius: 999, fontSize: '0.65rem', fontWeight: 700,
            textTransform: 'uppercase',
            backgroundColor: p.isCompleted ? '#dcfce7' : p.isCancelled ? '#fee2e2' : p.isPendingApproval ? '#fef9c3' : '#e0f2fe',
            color: p.isCompleted ? '#16a34a' : p.isCancelled ? '#dc2626' : p.isPendingApproval ? '#ca8a04' : '#0284c7'
          }}>
            {p.grn.status.replace('_', ' ')}
          </span>
        </div>
        <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: 4 }}>
          Source: {p.resolveSourceLabel(p.grn)}
        </div>
      </div>

      <div style={{
        marginBottom: '1rem', backgroundColor: '#fff', padding: '1rem',
        border: '1px solid #e2e8f0', borderRadius: 12
      }}>
        <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
          Attachments
        </div>
        <EntityAttachmentsField
          folder={p.grnMediaFolder}
          label="Upload GRN documents / scans"
          value={p.attachmentUrls}
          onChange={(urls) => { void p.handleAttachmentChange(urls); }}
          syncing={p.syncingAttachments}
          disabled={p.isLocked}
        />
      </div>

      {p.isCompleted && (
        <div style={{
          marginBottom: '1rem', padding: '0.75rem', borderRadius: 10,
          backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534', fontSize: '0.8rem'
        }}>
          This GRN is approved and read-only.
        </div>
      )}

      {p.isCancelled && (
        <div style={{
          marginBottom: '1rem', padding: '0.75rem', borderRadius: 10,
          backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', fontSize: '0.8rem'
        }}>
          This GRN is cancelled and read-only.
        </div>
      )}

      {p.isPendingApproval && (
        <div style={{
          marginBottom: '1rem', padding: '0.75rem', borderRadius: 10,
          backgroundColor: '#fffbeb', border: '1px solid #fef3c7', color: '#92400e', fontSize: '0.8rem'
        }}>
          This GRN is pending approval. You can still modify its items.
        </div>
      )}

      {p.pendingPOLines && p.pendingPOLines.length > 0 && p.isDraft && (
        <div style={{
          marginBottom: '1rem',
          backgroundColor: '#f0fdf4',
          border: '1px solid #bbf7d0',
          borderRadius: 12,
          padding: '0.85rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 700, color: '#166534', fontSize: '0.8rem' }}>
              Pending PO Items ({p.pendingPOLines.length})
            </span>
            {p.handleImportAllPOLines && (
              <Button
                variant="primary"
                onClick={p.handleImportAllPOLines}
                disabled={p.addingItem}
                style={{ fontSize: '0.7rem', padding: '3px 8px', backgroundColor: '#059669', borderColor: '#059669' }}
              >
                Import All
              </Button>
            )}
          </div>
          <div style={{ fontSize: '0.72rem', color: '#15803d' }}>
            Tap an item below to pre-fill the receipt form:
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {p.pendingPOLines.map((line: any, idx: number) => {
              const pendingQty = Math.max(1, Number(line.ordered_quantity || 0) - Number(line.received_quantity || 0));
              return (
                <button
                  key={line.id || idx}
                  type="button"
                  onClick={() => p.handleImportPOLine && p.handleImportPOLine(line)}
                  style={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #86efac',
                    borderRadius: 6,
                    padding: '4px 8px',
                    fontSize: '0.7rem',
                    color: '#14532d',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  +{line.variant_name || line.sku_code || 'Line'} ({pendingQty})
                </button>
              );
            })}
          </div>
        </div>
      )}

      <GRNItemsListMobile p={p} />

      <BarcodeQRScannerModal
        isOpen={showScanner}
        onClose={() => setShowScanner(false)}
        lookupUrl="/catalogue/variants"
        onScanSuccess={(v) => {
          p.selectVariant(v);
        }}
      />
      {p.isDraft && (
      <GRNItemsAddFormMobile p={p} setShowScanner={setShowScanner} />
      )}

      {p.isLocked && (
        <div style={{ marginTop: '1rem' }}>
          <Button variant="secondary" onClick={p.handleCancelClick} style={{ width: '100%' }}>
            Back to list
          </Button>
        </div>
      )}

      {!p.isLocked && (
        <div style={{
          marginTop: '1.25rem',
          background: '#fff',
          border: '1px solid #e2e8f0',
          borderRadius: 12,
          padding: '0.85rem 1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)'
        }}>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Button variant="secondary" onClick={p.handleCancelClick} style={{ flex: 1 }}>
              Back
            </Button>

            {p.isDraft && (
              <Button
                variant="primary"
                onClick={p.handleSubmitApproval}
                disabled={p.completing || !(p.grn.items?.length)}
                style={{ flex: 2 }}
              >
                {p.completing ? 'Submitting...' : 'Submit Approval'}
              </Button>
            )}

            {p.isPendingApproval && (
              <Button
                variant="primary"
                onClick={p.handleApprove}
                disabled={p.completing}
                style={{ flex: 2 }}
              >
                {p.completing ? 'Approving...' : 'Approve'}
              </Button>
            )}
          </div>

          <Button
            variant="secondary"
            onClick={p.handleCancel}
            disabled={p.completing}
            style={{
              width: '100%',
              backgroundColor: '#fee2e2',
              color: '#dc2626',
              border: '1px solid #fca5a5'
            }}
          >
            {p.completing ? 'Cancelling...' : 'Cancel GRN'}
          </Button>
        </div>
      )}
    </div>
  );
};
