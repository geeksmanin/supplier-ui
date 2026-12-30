import React from 'react';
import { Button, MobileSearchBar, MobileTable, MobileFAB, MobileBottomBanner } from '@geeksman/core-ui';
import type { SMSGatewayViewProps } from '../../hooks/useSMSGateway';

const mobileInputStyle: React.CSSProperties = {
  padding: '0.6rem',
  borderRadius: '8px',
  border: '1px solid var(--color-border)',
};

export const SMSIntegrationPageMobile: React.FC<SMSGatewayViewProps> = ({
  accounts,
  templates,
  logs,
  search,
  setSearch,
  showAccountForm,
  setShowAccountForm,
  accountForm,
  setAccountForm,
  openNewAccount,
  handleSaveAccount,
}) => {
  const q = search.trim().toLowerCase();
  const filtered = accounts.filter(
    (a) =>
      !q ||
      a.connection_name.toLowerCase().includes(q) ||
      a.sender_id.toLowerCase().includes(q) ||
      (a.provider || '').toLowerCase().includes(q) ||
      (a.status || '').toLowerCase().includes(q),
  );

  return (
    <div style={{ padding: '0.75rem', paddingBottom: '5rem' }}>
      <MobileSearchBar value={search} onChange={setSearch} placeholder="Search SMS gateways..." />
      <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', margin: '0.5rem 0' }}>
        {accounts.length} Gateways · {templates.length} DLT Templates · {logs.length} Logs
      </div>
      <MobileTable
        data={filtered}
        keyExtractor={(row) => row.id}
        columns={[
          { id: 'connection_name', header: 'Gateway', accessor: (row) => row.connection_name, isPrimary: true },
          { id: 'sender_id', header: 'Sender ID', accessor: (row) => row.sender_id },
          { id: 'status', header: 'Status', accessor: (row) => row.status, type: 'badge' },
        ]}
      />
      <MobileFAB onClick={openNewAccount} label="+" />
      <MobileBottomBanner isOpen={showAccountForm} onClose={() => setShowAccountForm(false)} title="Connect SMS Gateway">
        <form onSubmit={handleSaveAccount} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <input
            type="text"
            required
            placeholder="Connection Name"
            value={accountForm.connection_name}
            onChange={(e) => setAccountForm({ ...accountForm, connection_name: e.target.value })}
            style={mobileInputStyle}
          />
          <input
            type="text"
            required
            placeholder="Auth Key"
            value={accountForm.auth_key}
            onChange={(e) => setAccountForm({ ...accountForm, auth_key: e.target.value })}
            style={mobileInputStyle}
          />
          <input
            type="text"
            required
            placeholder="Sender ID (SYNCHX)"
            value={accountForm.sender_id}
            onChange={(e) => setAccountForm({ ...accountForm, sender_id: e.target.value })}
            style={mobileInputStyle}
          />
          <Button type="submit" variant="primary">
            Save Gateway
          </Button>
        </form>
      </MobileBottomBanner>
    </div>
  );
};
