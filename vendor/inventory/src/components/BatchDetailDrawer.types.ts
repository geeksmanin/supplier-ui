import React from 'react';
import { LedgerBatchRow, BatchDetailPayload } from '../hooks/useBatchesList';

export interface BatchDetailDrawerProps {
  selectedBatch: LedgerBatchRow;
  batchDetail: BatchDetailPayload | null;
  detailLoading: boolean;
  onClose: () => void;
}
