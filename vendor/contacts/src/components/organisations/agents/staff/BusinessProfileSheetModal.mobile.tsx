import React from 'react';
import { X } from 'lucide-react';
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

export const BusinessProfileSheetModalMobile: React.FC<BusinessProfileSheetModalProps> = ({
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

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.5)',
        backdropFilter: 'blur(4px)',
        zIndex: 100,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxHeight: '90vh',
          overflowY: 'auto',
          backgroundColor: 'var(--color-surface, var(--bg-card))',
          borderTopLeftRadius: '18px',
          borderTopRightRadius: '18px',
          padding: '10px 16px 24px',
          boxShadow: '0 -12px 30px rgba(0, 0, 0, 0.16)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            width: '36px',
            height: '4px',
            borderRadius: '999px',
            backgroundColor: 'var(--border-color)',
            margin: '0 auto 10px',
          }}
        />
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
          <span style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>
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
              minWidth: '40px',
              minHeight: '40px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '8px',
            }}
            aria-label="Close sheet"
          >
            <X size={20} />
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
