import React from 'react';
import { BatchDetailDrawerProps } from './BatchDetailDrawer.types';
import { BatchDetailBody } from './BatchDetailBody';

export const BatchDetailDrawerDesktop: React.FC<BatchDetailDrawerProps> = ({
  selectedBatch,
  batchDetail,
  detailLoading,
  onClose,
}) => (
  <div>
    <div className="batch-drawer-backdrop" onClick={onClose} />
    <div className="batch-drawer-panel">
      <div className="batch-drawer-header">
        <div>
          <div className="batch-section-title">Batch Provenance & Stock Ledger Detail</div>
          <div className="batch-code-mono">{selectedBatch.batch_code}</div>
        </div>
        <button type="button" className="batch-drawer-close" onClick={onClose}>&times;</button>
      </div>
      <div className="batch-drawer-body">
        <BatchDetailBody selectedBatch={selectedBatch} batchDetail={batchDetail} detailLoading={detailLoading} />
      </div>
    </div>
  </div>
);
