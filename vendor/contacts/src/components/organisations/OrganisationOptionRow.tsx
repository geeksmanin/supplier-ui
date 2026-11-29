import React from 'react';
import { User, MapPin, Plus } from 'lucide-react';
import { Organisation } from './types';
import { formatOrganisationLocation, getOrganisationPrimaryContact, CREATE_NEW_ORG_ID } from './organisationSelect.helpers';

export interface OrganisationOptionRowProps {
  organisation: Organisation;
  isSelected: boolean;
}

export const OrganisationOptionRow: React.FC<OrganisationOptionRowProps> = ({
  organisation,
  isSelected,
}) => {
  if (organisation.id === CREATE_NEW_ORG_ID || (organisation as any)._isCreateOption) {
    return (
      <div
        data-testid="select-create-org-row"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          color: '#2563eb',
          fontWeight: 600,
          padding: '2px 0',
        }}
      >
        <div
          style={{
            width: '20px',
            height: '20px',
            borderRadius: '4px',
            backgroundColor: '#eff6ff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#2563eb',
            flexShrink: 0,
          }}
        >
          <Plus size={13} strokeWidth={2.5} />
        </div>
        <span style={{ fontSize: '0.82rem' }}>{organisation.name}</span>
      </div>
    );
  }

  const primaryContact = getOrganisationPrimaryContact(organisation);
  const location = formatOrganisationLocation(organisation);

  return (
    <div style={{ flex: 1, minWidth: 0 }}>
      {/* Row 1: Name and Badge */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
        <div
          style={{
            fontSize: '0.82rem',
            fontWeight: isSelected ? 700 : 600,
            color: isSelected ? '#1d4ed8' : '#1e293b',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {organisation.name}
        </div>
        {organisation.code && (
          <span
            style={{
              fontSize: '0.68rem',
              padding: '1px 5px',
              borderRadius: '4px',
              backgroundColor: '#f1f5f9',
              color: '#64748b',
              fontWeight: 600,
              flexShrink: 0,
            }}
          >
            {organisation.code}
          </span>
        )}
      </div>

      {/* Row 2: Primary Contact & Address */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontSize: '0.72rem',
          color: '#64748b',
          marginTop: '3px',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {primaryContact && (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
            <User size={12} style={{ color: '#64748b', flexShrink: 0 }} />
            <span style={{ color: '#475569', fontWeight: 500 }}>{primaryContact.name}</span>
            {primaryContact.phone && <span style={{ color: '#94a3b8' }}>({primaryContact.phone})</span>}
          </span>
        )}

        {location && (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '3px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            <MapPin size={11} style={{ color: '#94a3b8', flexShrink: 0 }} />
            <span>{location}</span>
          </span>
        )}
      </div>
    </div>
  );
};
