import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  useIsMobile,
  Category3DIcon,
  Group3DIcon,
  Brand3DIcon,
  Currency3DIcon,
  HSN3DIcon,
  Variant3DIcon,
} from '@geeksman/core-ui';
import { CategoryList } from './CategoryList/CategoryList';
import { GroupList } from './GroupList/GroupList';
import { BrandList } from './BrandList/BrandList';
import { CurrencyList } from './CurrencyList/CurrencyList';
import { HSNList } from './HSNList/HSNList';
import { AttributeList } from './AttributeList/AttributeList';

interface MasterTabSpec {
  id: string;
  label: string;
  icon: React.ReactNode;
  component: React.ReactNode;
}

const MASTER_TABS: MasterTabSpec[] = [
  { id: 'categories', label: 'Categories', icon: <Category3DIcon size={20} />, component: <CategoryList /> },
  { id: 'groups', label: 'Groups', icon: <Group3DIcon size={20} />, component: <GroupList /> },
  { id: 'brands', label: 'Brands', icon: <Brand3DIcon size={20} />, component: <BrandList /> },
  { id: 'currencies', label: 'Currencies', icon: <Currency3DIcon size={20} />, component: <CurrencyList /> },
  { id: 'hsn-masters', label: 'HSN Masters', icon: <HSN3DIcon size={20} />, component: <HSNList /> },
  { id: 'attributes', label: 'Option Attributes', icon: <Variant3DIcon size={20} />, component: <AttributeList /> },
];

export const CatalogueMastersPage: React.FC = () => {
  const isMobile = useIsMobile();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'categories';
  const [activeTabId, setActiveTabId] = useState(initialTab);

  useEffect(() => {
    const currentTab = searchParams.get('tab');
    if (currentTab && currentTab !== activeTabId) {
      setActiveTabId(currentTab);
    }
  }, [searchParams]);

  const handleSelectTab = (tabId: string) => {
    setActiveTabId(tabId);
    setSearchParams({ tab: tabId }, { replace: true });
  };

  const activeTab = MASTER_TABS.find(t => t.id === activeTabId) || MASTER_TABS[0];

  return (
    <div style={{ padding: isMobile ? '0.5rem 0.25rem' : '1rem 1.5rem', width: '100%', boxSizing: 'border-box' }}>
      {/* 3D Icon Tabs Bar */}
      <div style={{
        display: 'flex',
        gap: '0.4rem',
        overflowX: 'auto',
        borderBottom: '2px solid #e2e8f0',
        marginBottom: isMobile ? '0.5rem' : '1rem',
        paddingBottom: '0.25rem',
        scrollbarWidth: 'none',
        WebkitOverflowScrolling: 'touch',
      }}>
        {MASTER_TABS.map((tab) => {
          const isActive = tab.id === activeTab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleSelectTab(tab.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: isMobile ? '0.45rem 0.75rem' : '0.55rem 1rem',
                borderRadius: '8px 8px 0 0',
                fontSize: isMobile ? '0.8rem' : '0.85rem',
                fontWeight: isActive ? 700 : 600,
                border: 'none',
                borderBottom: isActive ? '3px solid #2563eb' : '3px solid transparent',
                backgroundColor: isActive ? '#eff6ff' : 'transparent',
                color: isActive ? '#1d4ed8' : '#64748b',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.15s cubic-bezier(0.25, 1, 0.5, 1)',
              }}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content Container */}
      <div style={{
        backgroundColor: isMobile ? 'transparent' : '#ffffff',
        borderRadius: '12px',
        border: isMobile ? 'none' : '1px solid #e2e8f0',
        padding: isMobile ? 0 : '0.5rem 0'
      }}>
        {activeTab.component}
      </div>
    </div>
  );
};
