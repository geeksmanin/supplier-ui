import React from 'react';
import { Scale, X } from 'lucide-react';
import { OrganisationLedgerTab } from '../OrganisationLedgerTab';
import './ProfileAgentCards.css';

export interface PartyLedgerCardProps {
  organisationId: string;
  organisationName?: string;
  onClose?: () => void;
}

export const PartyLedgerCard: React.FC<PartyLedgerCardProps> = ({
  organisationId,
  organisationName = '',
  onClose,
}) => {
  return (
    <div className="profile-card-container" style={{ maxWidth: '100%', margin: '8px 0', padding: '16px' }}>
      <div className="profile-card-header" style={{ marginBottom: 14 }}>
        <div className="profile-card-header-left">
          <div className="profile-card-icon-wrap" style={{ backgroundColor: '#FEF3C7', color: '#D97706' }}>
            <Scale size={18} />
          </div>
          <div>
            <h4 className="profile-card-title">Party Financial Ledger</h4>
            <span className="profile-card-subtitle">
              {organisationName ? `${organisationName} • ` : ''}
              Double-entry accounting statement & running balance
            </span>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="profile-card-btn-action profile-card-btn-dismiss"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
        <OrganisationLedgerTab
          organisationId={organisationId}
          organisationName={organisationName}
          ledgerDomain="FINANCIAL"
        />
      </div>
    </div>
  );
};
