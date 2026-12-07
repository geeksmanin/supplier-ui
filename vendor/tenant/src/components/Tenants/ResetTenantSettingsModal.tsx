import React from 'react';
import { Button, Input } from '@geeksman/core-ui';
import type { TenantRecord } from '../../types/tenant';

export interface ResetTenantSettingsModalProps {
  tenant: TenantRecord;
  password: string;
  setPassword: (val: string) => void;
  loading: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ResetTenantSettingsModal: React.FC<ResetTenantSettingsModalProps> = ({
  tenant,
  password,
  setPassword,
  loading,
  onConfirm,
  onCancel,
}) => (
  <div className="tn-modal-backdrop" onClick={onCancel}>
    <div className="tn-modal-card" onClick={(e) => e.stopPropagation()}>
      <h3 className="tn-card-title">Reset Database — {tenant.name}</h3>
      <p className="tn-card-sub">
        All tenant data for <strong>{tenant.code}</strong> will be wiped and re-initialized.
      </p>
      <Input
        label="New Admin Password"
        type="password"
        placeholder="Enter new admin password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <div className="tn-flex-end">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button type="button" variant="danger" onClick={onConfirm} isLoading={loading}>
          Reset Database
        </Button>
      </div>
    </div>
  </div>
);
