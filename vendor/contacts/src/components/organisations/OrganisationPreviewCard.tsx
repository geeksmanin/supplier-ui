import React from 'react';
import { useNavigate } from 'react-router-dom';
import { User, MapPin, Phone, ExternalLink } from 'lucide-react';
import { Organisation } from './types';
import { formatOrganisationLocation, getOrganisationPrimaryContact } from './organisationSelect.helpers';

export interface OrganisationPreviewCardProps {
  organisation: Organisation;
  onClear: () => void;
  showProfileLink?: boolean;
  clearable?: boolean;
  disabled?: boolean;
  previewStyle?: React.CSSProperties;
}

export const OrganisationPreviewCard: React.FC<OrganisationPreviewCardProps> = ({
  organisation,
  onClear,
  showProfileLink = true,
  clearable = true,
  disabled = false,
  previewStyle,
}) => {
  let navigate: ReturnType<typeof useNavigate> | null = null;
  try {
    navigate = useNavigate();
  } catch {
    navigate = null;
  }

  const primaryContact = getOrganisationPrimaryContact(organisation);
  const location = formatOrganisationLocation(organisation);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        padding: '0.5rem 0.75rem',
        borderRadius: '8px',
        backgroundColor: '#f8fafc',
        border: '1px solid #e2e8f0',
        boxShadow: '0 1px 2px rgba(0, 0, 0, 0.04)',
        gap: '4px',
        ...previewStyle,
      }}
    >
      {/* Top Header: Contact Name & Profile link */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
          <User size={13} style={{ color: '#2563eb', flexShrink: 0 }} />
          <span
            style={{
              fontSize: '0.8rem',
              fontWeight: 600,
              color: '#1e293b',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {primaryContact ? primaryContact.name : 'No Primary Contact'}
          </span>
          {primaryContact?.designation && (
            <span style={{ fontSize: '0.7rem', color: '#64748b' }}>({primaryContact.designation})</span>
          )}
          {primaryContact?.phone && (
            <span
              style={{
                fontSize: '0.72rem',
                color: '#2563eb',
                fontWeight: 500,
                backgroundColor: '#eff6ff',
                padding: '1px 6px',
                borderRadius: '4px',
                marginLeft: '2px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px',
              }}
            >
              <Phone size={10} style={{ flexShrink: 0 }} />
              <span>{primaryContact.phone}</span>
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
          {showProfileLink && organisation.id && (
            <a
              href={`/#/contacts-organisations/${organisation.id}/360`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                const targetUrl = `/contacts-organisations/${organisation.id}/360`;
                if (navigate) {
                  navigate(targetUrl);
                } else {
                  window.location.hash = targetUrl;
                }
              }}
              style={{
                fontSize: '0.7rem',
                color: '#2563eb',
                textDecoration: 'none',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px',
                cursor: 'pointer',
              }}
              title="View Organisation Profile"
            >
              <span>Profile</span>
              <ExternalLink size={10} />
            </a>
          )}
          {clearable && !disabled && (
            <button
              type="button"
              onClick={onClear}
              style={{
                background: 'none',
                border: 'none',
                color: '#94a3af',
                cursor: 'pointer',
                fontSize: '0.85rem',
                padding: '0 2px',
                lineHeight: 1,
              }}
              title="Clear"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {/* Bottom: Address (City, District, State) */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.73rem', color: '#64748b' }}>
        <MapPin size={11} style={{ color: '#94a3b8', flexShrink: 0 }} />
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {location || 'Address not specified'}
        </span>
      </div>
    </div>
  );
};
