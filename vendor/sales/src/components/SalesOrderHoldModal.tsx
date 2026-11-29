import React from 'react';
import { Button, Input, Select } from '@geeksman/core-ui';

interface SalesOrderHoldModalProps {
  visible: boolean;
  orderNumber: string;
  holdReason: string;
  setHoldReason: (val: string) => void;
  holdNotes: string;
  setHoldNotes: (val: string) => void;
  onClose: () => void;
  onConfirm: () => void;
}

export const SalesOrderHoldModal: React.FC<SalesOrderHoldModalProps> = ({
  visible,
  orderNumber,
  holdReason,
  setHoldReason,
  holdNotes,
  setHoldNotes,
  onClose,
  onConfirm,
}) => {
  if (!visible) return null;

  return (
    <div className="so-hold-backdrop">
      <div className="so-hold-dialog">
        <h3 className="so-hold-title">Put Order on Hold ({orderNumber})</h3>
        <p className="so-hold-desc">
          Placing an order ON_HOLD pauses delivery challan creation and fulfillment until the hold is resolved.
        </p>
        <div className="so-hold-fields">
          <div>
            <label className="so-hold-label">Hold Reason *</label>
            <Select
              value={holdReason}
              onChange={(val) => setHoldReason(val as string)}
              options={[
                { value: 'CREDIT_LIMIT_EXCEEDED', label: 'Credit Limit Exceeded' },
                { value: 'PAYMENT_PENDING', label: 'Payment Pending / Overdue' },
                { value: 'CYLINDER_OVERDUE', label: 'Cylinder / Container Overdue' },
                { value: 'CUSTOMER_REQUEST', label: 'Customer Request' },
                { value: 'PRICE_DISCREPANCY', label: 'Price Discrepancy' },
                { value: 'DOCUMENT_MISSING', label: 'Compliance / Document Missing' },
                { value: 'OTHER', label: 'Other Operational Hold' },
              ]}
            />
          </div>
          <div>
            <label className="so-hold-label">Notes / Explanation</label>
            <Input
              value={holdNotes}
              onChange={(e) => setHoldNotes(e.target.value)}
              placeholder="Enter details for placing this hold..."
            />
          </div>
        </div>
        <div className="so-hold-actions">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            style={{ backgroundColor: '#b45309', color: '#fff', border: 'none' }}
            onClick={onConfirm}
          >
            Confirm Put On Hold
          </Button>
        </div>
      </div>
    </div>
  );
};
