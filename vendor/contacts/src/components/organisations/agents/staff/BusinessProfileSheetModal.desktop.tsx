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
import {
  BusinessProfileSheetModalProps,
  PROFILE_SHEET_TITLES,
} from './BusinessProfileSheetModal.types';

export const BusinessProfileSheetModalDesktop: React.FC<BusinessProfileSheetModalProps> = ({
  activeSheet,
  business,
  addresses,
  contacts,
  canManage = true,
  scope = 'customer',
  onClose,
  onBusinessUpdated,
  onSetPrimary,
}) => {
  if (!activeSheet) return null;

  const isWide = activeSheet === 'ledger' || activeSheet === 'invoices' || activeSheet === 'orders';

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.45)',
        backdropFilter: 'blur(4px)',
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        boxSizing: 'border-box',
      }}
      onClick={onClose}
    >
      <div
        style={{
          maxWidth: isWide ? '860px' : '560px',
          width: '100%',
          maxHeight: '92vh',
          overflowY: 'auto',
          backgroundColor: 'var(--color-surface, var(--bg-card))',
          borderRadius: '16px',
          padding: '16px',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
          position: 'relative',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '12px',
            borderBottom: '1px solid var(--border-color)',
            paddingBottom: '8px',
          }}
        >
          <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>
            {PROFILE_SHEET_TITLES[activeSheet]}
          </span>
          <button
            type="button"
            onClick={onClose}
            style={{
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              color: 'var(--text-secondary)',
              padding: '4px',
              borderRadius: '6px',
            }}
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        {activeSheet === 'edit' && (
          <BusinessOverviewCard
            data={business}
            onUpdate={(updated) => {
              onBusinessUpdated?.(updated);
              onClose();
            }}
            onSetPrimary={onSetPrimary}
          />
        )}

        {activeSheet === 'statutory' && (
          <StatutoryLicenseCard
            organisationId={business.id}
            initialData={{ gstin: business.gstin, pan: business.pan }}
            onUpdate={() => onBusinessUpdated?.({})}
          />
        )}

        {activeSheet === 'address' && (
          <AddressListCard
            organisationId={business.id}
            addresses={addresses}
            onAddressSaved={() => onBusinessUpdated?.({})}
          />
        )}

        {activeSheet === 'contacts' &&
          (scope === 'staff' ? (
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
          ))}

        {activeSheet === 'invoices' && (
          <PartyInvoicesCard organisationId={business.id} organisationName={business.name} onClose={onClose} />
        )}

        {activeSheet === 'orders' && (
          <PartyOrdersCard organisationId={business.id} organisationName={business.name} onClose={onClose} />
        )}

        {activeSheet === 'subscriptions' && (
          <PartySubscriptionsCard organisationId={business.id} organisationName={business.name} onClose={onClose} />
        )}

        {activeSheet === 'ledger' && (
          <PartyLedgerCard organisationId={business.id} organisationName={business.name} onClose={onClose} />
        )}
      </div>
    </div>
  );
};
