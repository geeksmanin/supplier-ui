import React from 'react';
import { UIRegistry, Pricing3DIcon } from '@geeksman/core-ui';
import { PricelistList } from './components/PricelistList';
import { PricingSettings } from './components/PricingSettings';

export function registerPricingModule() {
  // 1. Register main routes
  UIRegistry.registerRoute({
    path: '/pricelists',
    element: React.createElement(PricelistList),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/pricelists/settings',
    element: React.createElement(PricingSettings),
    isProtected: true
  });

  // 2. Register Navigation Items
  // Parent Main Nav Item
  UIRegistry.registerNavItem({
    id: 'pricing-main',
    label: 'Pricing',
    path: '/pricelists', // default click target
    icon: React.createElement(Pricing3DIcon),
    section: 'main',
    bgGradient: 'transparent',
    sublabel: 'Pricelists & Rules'
  });

  // Sub-Navigation under Pricing
  UIRegistry.registerNavItem({
    id: 'pricing-pricelists',
    label: 'Pricelists',
    path: '/pricelists',
    icon: React.createElement('span', null, '📋'),
    section: 'extended',
    parentId: 'pricing-main'
  });

  UIRegistry.registerNavItem({
    id: 'pricing-settings',
    label: 'Configuration',
    path: '/pricelists/settings',
    icon: React.createElement('span', null, '⚙️'),
    section: 'extended',
    parentId: 'pricing-main'
  });

  // 3. Register Search Items
  UIRegistry.registerSearchItem({
    id: 'search-pricing-pricelists',
    title: 'Pricelists',
    description: 'View and manage pricing engines, customer catalogs, and validity schedules',
    category: 'Pricing',
    keywords: ['pricing', 'pricelists', 'rules', 'rates'],
    action: (navigate) => navigate('/pricelists')
  });

  UIRegistry.registerSearchItem({
    id: 'search-pricing-settings',
    title: 'Pricing Settings',
    description: 'Configure active price levels and fallback price resolution policies',
    category: 'Pricing',
    keywords: ['pricing settings', 'price levels', 'fallback price', 'batch cost'],
    action: (navigate) => navigate('/pricelists/settings')
  });
}
