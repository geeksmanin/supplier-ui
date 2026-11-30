import React from 'react';
import { X } from 'lucide-react';
import { BusinessOverviewData } from '../../cards/types';
import { BusinessOverviewCard } from '../../cards/BusinessOverviewCard';
import { StatutoryLicenseCard } from '../../cards/StatutoryLicenseCard';
import { AddressListCard } from '../../cards/AddressListCard';
import { ContactPersonsCard } from '../../cards/ContactPersonsCard';
import { PartyInvoicesCard } from '../../cards/PartyInvoicesCard';
import { PartyOrdersCard } from '../../cards/PartyOrdersCard';
import { PartySubscriptionsCard } from '../../cards/PartySubscriptionsCard';
import { PartyLedgerCard } from '../../cards/PartyLedgerCard';

export type ProfileSheetType =
  | 'edit'
  | 'statutory'
  | 'address'
  | 'contacts'
  | 'invoices'
  | 'orders'
  | 'subscriptions'
  | 'ledger'
  | null;

export interface BusinessProfileSheetModalProps {
  activeSheet: ProfileSheetType;
  business: BusinessOverviewData;
  addresses: any[];
  contacts: any[];
  onClose: () => void;
  onBusinessUpdated?: (updated: Partial<BusinessOverviewData>) => void;
  onSetPrimary?: () => void;
}

export const BusinessProfileSheetModal: React.FC<BusinessProfileSheetModalProps> = ({
  activeSheet,
  business,
  addresses,
  contacts,
  onClose,
  onBusinessUpdated,
  onSetPrimary,
}) => {
  if (!activeSheet) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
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
          maxWidth:
            activeSheet === 'ledger' || activeSheet === 'invoices' || activeSheet === 'orders'
              ? '860px'
              : '560px',
          width: '100%',
          maxHeight: '92vh',
          overflowY: 'auto',
          backgroundColor: 'var(--color-surface, #ffffff)',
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
            borderBottom: '1px solid #f1f5f9',
            paddingBottom: '8px',
          }}
        >
          <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--color-text-primary, #0f172a)' }}>
            {activeSheet === 'edit' && 'Edit Business Overview'}
            {activeSheet === 'statutory' && 'Statutory & Tax Licenses'}
            {activeSheet === 'address' && 'Manage Company Addresses'}
            {activeSheet === 'contacts' && 'Authorized Team Members'}
            {activeSheet === 'invoices' && 'Sales Invoices'}
            {activeSheet === 'orders' && 'Sales Orders'}
            {activeSheet === 'subscriptions' && 'Subscriptions & Recurring'}
            {activeSheet === 'ledger' && 'Party Financial Ledger'}
          </span>
          <button
            type="button"
            onClick={onClose}
            style={{
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              color: 'var(--color-text-secondary, #64748b)',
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
            initialData={{
              gstin: business.gstin,
              pan: business.pan,
            }}
            onUpdate={() => {
              onBusinessUpdated?.({});
            }}
          />
        )}

        {activeSheet === 'address' && (
          <AddressListCard
            organisationId={business.id}
            addresses={addresses}
            onAddressSaved={() => {
              onBusinessUpdated?.({});
            }}
          />
        )}

        {activeSheet === 'contacts' && (
          <ContactPersonsCard
            organisationId={business.id}
            persons={contacts}
            onPersonSaved={() => {
              onBusinessUpdated?.({});
            }}
          />
        )}

        {activeSheet === 'invoices' && (
          <PartyInvoicesCard
            organisationId={business.id}
            organisationName={business.name}
            onClose={onClose}
          />
        )}

        {activeSheet === 'orders' && (
          <PartyOrdersCard
            organisationId={business.id}
            organisationName={business.name}
            onClose={onClose}
          />
        )}

        {activeSheet === 'subscriptions' && (
          <PartySubscriptionsCard
            organisationId={business.id}
            organisationName={business.name}
            onClose={onClose}
          />
        )}

        {activeSheet === 'ledger' && (
          <PartyLedgerCard
            organisationId={business.id}
            organisationName={business.name}
            onClose={onClose}
          />
        )}
      </div>
    </div>
  );
};

