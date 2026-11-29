import React from 'react';
import {
  Edit3,
  FileText,
  MapPin,
  Users,
  Star,
  Building2,
} from 'lucide-react';
import './ProfileAgentCards.css';

export interface BusinessActionBarProps {
  isPrimary?: boolean;
  hasMultipleBusinesses?: boolean;
  onEdit?: () => void;
  onManageStatutory?: () => void;
  onManageAddresses?: () => void;
  onManageContacts?: () => void;
  onSetPrimary?: () => void;
  onSwitchBusiness?: () => void;
}

export const BusinessActionBar: React.FC<BusinessActionBarProps> = ({
  isPrimary = false,
  hasMultipleBusinesses = false,
  onEdit,
  onManageStatutory,
  onManageAddresses,
  onManageContacts,
  onSetPrimary,
  onSwitchBusiness,
}) => {
  return (
    <div className="business-action-bar-container">
      <div className="business-action-bar-scroll">
        {onEdit && (
          <button
            type="button"
            className="business-action-pill pill-primary"
            onClick={onEdit}
            title="Edit business name and details"
          >
            <Edit3 size={15} />
            <span>Edit Profile</span>
          </button>
        )}

        {onManageStatutory && (
          <button
            type="button"
            className="business-action-pill"
            onClick={onManageStatutory}
            title="Manage GST, PAN and compliance licenses"
          >
            <FileText size={15} />
            <span>Statutory & Tax</span>
          </button>
        )}

        {onManageAddresses && (
          <button
            type="button"
            className="business-action-pill"
            onClick={onManageAddresses}
            title="Manage registered and branch addresses"
          >
            <MapPin size={15} />
            <span>Addresses</span>
          </button>
        )}

        {onManageContacts && (
          <button
            type="button"
            className="business-action-pill"
            onClick={onManageContacts}
            title="Manage team members and POCs"
          >
            <Users size={15} />
            <span>Team & POCs</span>
          </button>
        )}

        {!isPrimary && onSetPrimary && (
          <button
            type="button"
            className="business-action-pill pill-star"
            onClick={onSetPrimary}
            title="Set this business as primary"
          >
            <Star size={15} />
            <span>Set as Primary</span>
          </button>
        )}

        {hasMultipleBusinesses && onSwitchBusiness && (
          <button
            type="button"
            className="business-action-pill pill-switch"
            onClick={onSwitchBusiness}
            title="Switch to another business entity"
          >
            <Building2 size={15} />
            <span>Switch Business</span>
          </button>
        )}
      </div>
    </div>
  );
};
