import React from 'react';
import { X } from 'lucide-react';
import { BusinessOverviewData } from '../../cards/types';
import { BusinessOverviewCard } from '../../cards/BusinessOverviewCard';
import { StatutoryLicenseCard } from '../../cards/StatutoryLicenseCard';
import { AddressListCard } from '../../cards/AddressListCard';
import { ContactPersonsCard } from '../../cards/ContactPersonsCard';
import { CustomerTeamContactsCard } from '../customer/CustomerTeamContactsCard';
import { PartyInvoicesCard } from '../../cards/PartyInvoicesCard';
import { PartyOrdersCard } from '../../cards/PartyOrdersCard';
import { PartySubscriptionsCard } from '../../cards/PartySubscriptionsCard';
import { PartyLedgerCard } from '../../cards/PartyLedgerCard';
import { ProfileSheetType, PROFILE_SHEET_TITLES } from './BusinessProfileSheetModal.types';

export type ActiveOpType = Exclude<ProfileSheetType, null>;

export interface ChatOpEntry {
  id: string;
  type: ActiveOpType;
  prompt: string;
  timestamp: string;
}

export const OP_PROMPTS: Record<ActiveOpType, string> = {
  invoices: 'Show my sales invoices',
  orders: 'Show my sales orders',
  subscriptions: 'Show my subscriptions & recurring plans',
  ledger: 'Show my party financial ledger',
  edit: 'Update business overview details',
  statutory: 'Manage GSTIN, PAN & statutory licenses',
  address: 'Manage company billing & shipping addresses',
  contacts: 'Manage team members & link staff by phone',
};

export interface BusinessProfileChatOpsProps {
  chatOps: ChatOpEntry[];
  business: BusinessOverviewData;
  addresses: any[];
  contacts: any[];
  canManage: boolean;
  scope: 'customer' | 'staff';
  onBusinessUpdated?: (updated: Partial<BusinessOverviewData>) => void;
  onSetPrimary?: () => void;
  onCloseOp: (type: ActiveOpType) => void;
}

export const BusinessProfileChatOps: React.FC<BusinessProfileChatOpsProps> = ({
  chatOps,
  business,
  addresses,
  contacts,
  canManage,
  scope,
  onBusinessUpdated,
  onSetPrimary,
  onCloseOp,
}) => {
  const renderOpContent = (type: ActiveOpType) => {
    switch (type) {
      case 'edit':
        return (
          <BusinessOverviewCard
            data={business}
            onUpdate={(updated) => {
              onBusinessUpdated?.(updated);
              onCloseOp('edit');
            }}
            onSetPrimary={onSetPrimary}
          />
        );
      case 'statutory':
        return (
          <StatutoryLicenseCard
            organisationId={business.id}
            initialData={{ gstin: business.gstin, pan: business.pan }}
            onUpdate={() => onBusinessUpdated?.({})}
          />
        );
      case 'address':
        return (
          <AddressListCard
            organisationId={business.id}
            addresses={addresses}
            onAddressSaved={() => onBusinessUpdated?.({})}
          />
        );
      case 'contacts':
        return scope === 'staff' ? (
          <ContactPersonsCard
            organisationId={business.id}
            persons={contacts}
            primaryContactId={business.primary_contact_id}
            canManage={canManage}
            onPersonSaved={() => onBusinessUpdated?.({})}
          />
        ) : (
          <CustomerTeamContactsCard
            organisationId={business.id}
            persons={contacts}
            primaryContactId={business.primary_contact_id}
            canManage={canManage}
            onPersonSaved={() => onBusinessUpdated?.({})}
          />
        );
      case 'invoices':
        return (
          <PartyInvoicesCard
            organisationId={business.id}
            organisationName={business.name}
            onClose={() => onCloseOp('invoices')}
          />
        );
      case 'orders':
        return (
          <PartyOrdersCard
            organisationId={business.id}
            organisationName={business.name}
            onClose={() => onCloseOp('orders')}
          />
        );
      case 'subscriptions':
        return (
          <PartySubscriptionsCard
            organisationId={business.id}
            organisationName={business.name}
            onClose={() => onCloseOp('subscriptions')}
          />
        );
      case 'ledger':
        return (
          <PartyLedgerCard
            organisationId={business.id}
            organisationName={business.name}
            onClose={() => onCloseOp('ledger')}
          />
        );
    }
  };

  return (
    <>
      {chatOps.map((entry) => (
        <div
          key={entry.id}
          data-testid={`business-chat-op-${entry.type}`}
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
            maxWidth: '680px',
            width: '100%',
            marginTop: '4px',
            marginBottom: '10px',
          }}
        >
          {/* Outgoing User Chat Bubble */}
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <div
              style={{
                backgroundColor: 'var(--chat-outgoing-bg, #D9FDD3)',
                color: 'var(--text-primary, #111B21)',
                padding: '8px 12px',
                borderRadius: '12px 12px 2px 12px',
                fontSize: '13px',
                fontWeight: 500,
                maxWidth: '80%',
                boxShadow: '0 1px 2px rgba(0, 0, 0, 0.08)',
                display: 'flex',
                alignItems: 'baseline',
                gap: '8px',
              }}
            >
              <span>{entry.prompt}</span>
              <span style={{ fontSize: '10px', color: 'var(--text-secondary, #667781)', flexShrink: 0 }}>
                {entry.timestamp}
              </span>
            </div>
          </div>

          {/* Incoming Assistant Chat Card */}
          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <div
              style={{
                width: '100%',
                backgroundColor: 'var(--color-surface, #FFFFFF)',
                borderRadius: '4px 14px 14px 14px',
                border: '1px solid var(--border-color, #E2E8F0)',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
                padding: '10px 12px',
                boxSizing: 'border-box',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '8px',
                  paddingBottom: '6px',
                  borderBottom: '1px solid var(--border-subtle, #F1F5F9)',
                }}
              >
                <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--primary, #008069)' }}>
                  {PROFILE_SHEET_TITLES[entry.type]}
                </span>
                <button
                  type="button"
                  onClick={() => onCloseOp(entry.type)}
                  aria-label={`Close ${PROFILE_SHEET_TITLES[entry.type]}`}
                  title="Close"
                  style={{
                    border: 'none',
                    background: 'transparent',
                    cursor: 'pointer',
                    color: 'var(--text-secondary, #64748B)',
                    padding: '4px',
                    borderRadius: '6px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <X size={16} />
                </button>
              </div>

              {renderOpContent(entry.type)}
            </div>
          </div>
        </div>
      ))}
    </>
  );
};

