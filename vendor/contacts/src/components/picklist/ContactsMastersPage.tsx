import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Building2,
  Briefcase,
  ShoppingBag,
  Scale,
  Layers,
  Boxes,
  MapPin,
  FileText,
  Users,
  Award
} from 'lucide-react';
import {
  OrganisationGroupsManager,
  IndustriesManager,
  BusinessCategoriesManager,
  ConstitutionTypesManager,
  OrganisationCategoriesManager,
  OrganisationTypesManager,
  AddressTypesManager,
  DocumentTypesManager,
  ContactTypesManager,
  ContactDesignationsManager
} from './MasterManagers';

interface MasterTabSpec {
  id: string;
  label: string;
  icon: React.ComponentType<{ size?: number | string; style?: React.CSSProperties }> | React.ComponentType<any>;
  component: React.ReactNode;
}

const MASTER_TABS: MasterTabSpec[] = [
  { id: 'org-groups', label: 'Organisation Groups', icon: Building2, component: <OrganisationGroupsManager /> },
  { id: 'industries', label: 'Industries', icon: Briefcase, component: <IndustriesManager /> },
  { id: 'business-categories', label: 'Business Categories', icon: ShoppingBag, component: <BusinessCategoriesManager /> },
  { id: 'constitution-types', label: 'Constitution Types', icon: Scale, component: <ConstitutionTypesManager /> },
  { id: 'org-categories', label: 'Organisation Categories', icon: Layers, component: <OrganisationCategoriesManager /> },
  { id: 'org-types', label: 'Organisation Types', icon: Boxes, component: <OrganisationTypesManager /> },
  { id: 'address-types', label: 'Address Types', icon: MapPin, component: <AddressTypesManager /> },
  { id: 'document-types', label: 'Document Types', icon: FileText, component: <DocumentTypesManager /> },
  { id: 'contact-types', label: 'Contact Types', icon: Users, component: <ContactTypesManager /> },
  { id: 'contact-designations', label: 'Designations', icon: Award, component: <ContactDesignationsManager /> },
];

export const ContactsMastersPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const getInitialTab = () => {
    const fromSearch = searchParams.get('tab');
    if (fromSearch && MASTER_TABS.some(t => t.id === fromSearch)) return fromSearch;
    const path = window.location.pathname || window.location.hash || '';
    for (const tab of MASTER_TABS) {
      if (path.includes(tab.id)) return tab.id;
    }
    return 'org-groups';
  };

  const [activeTabId, setActiveTabId] = useState(getInitialTab);

  useEffect(() => {
    const fromSearch = searchParams.get('tab');
    if (fromSearch && fromSearch !== activeTabId && MASTER_TABS.some(t => t.id === fromSearch)) {
      setActiveTabId(fromSearch);
      return;
    }
    const path = window.location.pathname || window.location.hash || '';
    for (const tab of MASTER_TABS) {
      if (path.includes(tab.id) && tab.id !== activeTabId) {
        setActiveTabId(tab.id);
        break;
      }
    }
  }, [searchParams, activeTabId]);

  const handleSelectTab = (tabId: string) => {
    setActiveTabId(tabId);
    setSearchParams({ tab: tabId }, { replace: true });
  };

  const activeTab = MASTER_TABS.find(t => t.id === activeTabId) || MASTER_TABS[0];

  return (
    <div style={{
      padding: '1.25rem 1.75rem',
      width: '100%',
      minHeight: 'calc(100vh - 70px)',
      boxSizing: 'border-box',
    }}>
      {/* Modern Segmented Pill Tabs Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.4rem',
        overflowX: 'auto',
        backgroundColor: '#ffffff',
        padding: '0.4rem 0.5rem',
        borderRadius: '12px',
        border: '1px solid #e2e8f0',
        boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
        marginBottom: '1rem',
        scrollbarWidth: 'thin',
      }}>
        {MASTER_TABS.map((tab) => {
          const isActive = tab.id === activeTab.id;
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
                flexShrink: 0,
              }}
              onMouseEnter={e => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = '#f8fafc';
                  e.currentTarget.style.color = '#0f172a';
                }
              }}
              onMouseLeave={e => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = '#64748b';
                }
              }}
            >
              <Icon size={15} style={{ color: isActive ? '#2563eb' : '#94a3b8' }} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Body Card */}
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        border: '1px solid #e2e8f0',
        boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
        padding: '1.25rem 1.5rem',
        width: '100%',
        boxSizing: 'border-box',
      }}>
        {activeTab.component}
      </div>
    </div>
  );
};
