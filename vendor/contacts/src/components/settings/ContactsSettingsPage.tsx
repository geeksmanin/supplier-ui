import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { FormDefaultsConfig, INDIAN_STATES_GST_OPTIONS } from '@geeksman/core-ui';
import { ConstitutionRulesConfig } from './ConstitutionRulesConfig';
import { Sliders, ShieldCheck } from 'lucide-react';

interface SettingsTabSpec {
  id: string;
  label: string;
  icon: React.ComponentType<{ size?: number | string; style?: React.CSSProperties }> | React.ComponentType<any>;
  description: string;
}

const SETTINGS_TABS: SettingsTabSpec[] = [
  {
    id: 'form-defaults',
    label: 'Form Defaults',
    icon: Sliders,
    description: 'Configure default choices pre-selected when creating new organisations and contacts.',
  },
  {
    id: 'constitution-rules',
    label: 'Constitution Rules',
    icon: ShieldCheck,
    description: 'Configure validation rules such as minimum required linked contacts based on constitution type.',
  },
];

export const ContactsSettingsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const getInitialTab = () => {
    const fromSearch = searchParams.get('tab');
    if (fromSearch && SETTINGS_TABS.some(t => t.id === fromSearch)) return fromSearch;
    return 'form-defaults';
  };

  const [activeTabId, setActiveTabId] = useState(getInitialTab);

  const handleSelectTab = (tabId: string) => {
    setActiveTabId(tabId);
    setSearchParams({ tab: tabId }, { replace: true });
  };

  return (
    <div
      style={{
        padding: '1.25rem 1.75rem',
        width: '100%',
        minHeight: 'calc(100vh - 70px)',
        boxSizing: 'border-box',
      }}
    >
      {/* Sub-settings Navigation Pill Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.4rem',
          backgroundColor: '#ffffff',
          padding: '0.4rem 0.5rem',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
          marginBottom: '1rem',
          scrollbarWidth: 'thin',
        }}
      >
        {SETTINGS_TABS.map((tab) => {
          const isActive = tab.id === activeTabId;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => handleSelectTab(tab.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                padding: '0.5rem 0.85rem',
                borderRadius: '8px',
                fontSize: '0.82rem',
                fontWeight: isActive ? 600 : 500,
                border: isActive ? '1px solid #bfdbfe' : '1px solid transparent',
                backgroundColor: isActive ? '#eff6ff' : 'transparent',
                color: isActive ? '#1d4ed8' : '#64748b',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.15s ease',
              }}
            >
              <Icon size={15} style={{ color: isActive ? '#2563eb' : '#94a3b8' }} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTabId === 'form-defaults' && (
        <FormDefaultsConfig
          formKey="contacts_organisation_form"
          title="Organisation & Contact Form Defaults"
          description="Configure default choices pre-selected when creating new organisations, customers, vendors, and contacts."
          fields={[
            {
              fieldKey: 'constitution_type_id',
              label: 'Constitution Type',
              description: 'Default constitution (e.g. Private Limited, Partnership, Proprietorship)',
              picklistEndpoint: '/contacts/constitution-types',
              masterTabUrl: '/#/contacts-masters?tab=constitution-types',
            },
            {
              fieldKey: 'organisation_group_id',
              label: 'Organisation Group',
              description: 'Default grouping (e.g. Corporate, Government, Retail)',
              picklistEndpoint: '/contacts/organisation-groups',
              masterTabUrl: '/#/contacts-masters?tab=org-groups',
            },
            {
              fieldKey: 'industry_id',
              label: 'Industry Type',
              description: 'Default sector / vertical (e.g. Information Technology, Pharmaceuticals)',
              picklistEndpoint: '/contacts/industries',
              masterTabUrl: '/#/contacts-masters?tab=industries',
            },
            {
              fieldKey: 'category_id',
              label: 'Organisation Category',
              description: 'Default primary tier / classification',
              picklistEndpoint: '/contacts/organisation-categories',
              masterTabUrl: '/#/contacts-masters?tab=org-categories',
            },
            {
              fieldKey: 'organisation_type_id',
              label: 'Organisation Type',
              description: 'Default entity classification (e.g. Regular, Branch, Subsidiary, Franchise)',
              picklistEndpoint: '/contacts/organisation-types',
              masterTabUrl: '/#/contacts-masters?tab=org-types',
            },
            {
              fieldKey: 'business_category_id',
              label: 'Business Category',
              description: 'Default operational scope (e.g. B2B, B2C, D2C)',
              picklistEndpoint: '/contacts/business-categories',
              masterTabUrl: '/#/contacts-masters?tab=business-categories',
            },
            {
              fieldKey: 'default_place_of_supply',
              label: 'Default Place of Supply',
              description: 'Default state / place of supply for billing and GST calculation',
              options: INDIAN_STATES_GST_OPTIONS,
            },
            {
              fieldKey: 'auto_create_default_contact',
              label: 'Auto-Create Default Contact',
              description: 'When enabled, automatically creates and links a primary contact with the organisation name if no contact is linked.',
              type: 'toggle',
              defaultValue: true,
              toggleLabels: {
                on: 'ON (Auto-create Contact)',
                off: 'OFF (Do Not Auto-create)',
              },
            },
          ]}
        />
      )}

      {activeTabId === 'constitution-rules' && <ConstitutionRulesConfig />}
    </div>
  );
};
