import React from 'react';
import { styles } from './OrganisationList.desktop.styles';
import { Mail, Phone } from 'lucide-react';
import type { Lead, AgencyRelation } from './OrganisationList.types';

export const getOrganisation360RelationColumns = (ctx: { selectedOrg: any }) => {
  const { selectedOrg } = ctx;
  const leadsColumns = [
    {
      key: 'orgId',
      label: 'Org ID',
      sortable: true,
      filterType: 'text' as const,
      render: () => selectedOrg?.code || ''
    },
    {
      key: 'leadName',
      label: 'Opportunity Name',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => <span style={{ fontWeight: 700 }}>{val}</span>
    },
    {
      key: 'leadSource',
      label: 'Source',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'assignedTo',
      label: 'Assigned To',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'stage',
      label: 'Stage',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => (
        <span style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem', borderRadius: '4px', backgroundColor: '#e0e7ff', color: '#4f46e5', fontWeight: 700 }}>
          {val}
        </span>
      )
    },
    {
      key: 'probability',
      label: 'Probability',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => `${val}%`
    },
    {
      key: 'amount',
      label: 'Est. Value',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => `₹${val.toLocaleString()}`
    },
    {
      key: 'nextFollowUp',
      label: 'Next Follow Up',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      filterType: 'text' as const
    }
  ];
  const agenciesColumns = [
    {
      key: 'orgId',
      label: 'Org ID',
      sortable: true,
      filterType: 'text' as const,
      render: () => selectedOrg?.code || ''
    },
    {
      key: 'companyName',
      label: 'Company Name',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => <span style={{ fontWeight: 700 }}>{val}</span>
    },
    {
      key: 'agencyName',
      label: 'Agency Name',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'relationship',
      label: 'Relationship',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'isPrimary',
      label: 'Primary Default',
      sortable: true,
      filterType: 'select' as const,
      filterOptions: [
        { label: 'Yes', value: 'true' },
        { label: 'No', value: 'false' }
      ],
      render: (val: any) => val ? 'Yes' : 'No'
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      filterType: 'select' as const,
      filterOptions: [
        { label: 'Active', value: 'Active' },
        { label: 'Inactive', value: 'Inactive' }
      ],
      render: (val: any) => (
        <span style={{ ...styles.badge, backgroundColor: '#ecfdf5', color: '#10b981' }}>{val}</span>
      )
    }
  ];
  return { leadsColumns, agenciesColumns };
};
