import React from 'react';
import { Button, DataListMobile, MobileFAB, MobileBottomBanner } from '@geeksman/core-ui';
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
    <div style={{ paddingBottom: '5rem', backgroundColor: '#FFFFFF' }}>
      <DataListMobile
        title="SMS Gateways"
        subtitle={`${accounts.length} Gateways · ${templates.length} DLT Templates · ${logs.length} Logs`}
        items={filtered}
        keyExtractor={(row) => row.id}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search SMS gateways..."
        cardProps={(row) => ({
          title: row.connection_name,
          subtitle: `Sender: ${row.sender_id} • ${row.provider || 'Gateway'}`,
          badge: {
            label: row.status || 'ACTIVE',
            color: row.status === 'ACTIVE' ? '#008069' : '#64748b',
            bg: row.status === 'ACTIVE' ? '#E7FCE3' : '#F1F5F9',
          },
        })}
        detailConfig={(row) => ({
          title: row.connection_name,
          subtitle: row.provider || 'SMS Gateway',
          badge: (
            <span
              style={{
                padding: '2px 8px',
                borderRadius: '10px',
                fontSize: '0.72rem',
                fontWeight: 700,
                backgroundColor: row.status === 'ACTIVE' ? '#E7FCE3' : '#F1F5F9',
                color: row.status === 'ACTIVE' ? '#008069' : '#64748b',
              }}
            >
              {row.status || 'ACTIVE'}
            </span>
          ),
          sections: [
            {
              title: 'Gateway Configuration',
              properties: [
                { label: 'Sender ID', value: row.sender_id },
                { label: 'Provider', value: row.provider || 'Default' },
                { label: 'Status', value: row.status || 'ACTIVE' },
              ],
            },
          ],
        })}
        emptyState={{
          title: 'No SMS gateways',
          description: 'Tap + to connect an SMS gateway.',
        }}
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
