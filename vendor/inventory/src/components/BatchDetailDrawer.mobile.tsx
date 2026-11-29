import React from 'react';
import { createPortal } from 'react-dom';
import { BatchDetailDrawerProps } from './BatchDetailDrawer.types';
import { BatchDetailBody } from './BatchDetailBody';

export const BatchDetailDrawerMobile: React.FC<BatchDetailDrawerProps> = ({
  selectedBatch,
  batchDetail,
  detailLoading,
  onClose,
}) =>
  createPortal(
    <div>
      <div className="batch-drawer-backdrop" onClick={onClose} />
      <div className="batches-mobile-sheet">
        <div className="batch-drawer-header" style={{ padding: '0 0 0.75rem 0' }}>
          <strong className="batch-code-mono">{selectedBatch.batch_code}</strong>
          <button type="button" onClick={onClose} className="batch-drawer-close">&times;</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginTop: '0.75rem' }}>
          <BatchDetailBody selectedBatch={selectedBatch} batchDetail={batchDetail} detailLoading={detailLoading} />
        </div>
      </div>
    </div>,
    document.body
  );
