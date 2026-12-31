import React from 'react';
import { UIRegistry } from '@geeksman/core-ui';
import { LocationTypeList } from './components/LocationTypeList';
import { LocationTreeList } from './components/LocationTreeList';
import { WarehouseFormPage } from './components/WarehouseFormPage';
import { Location360View } from './components/Location360View';
import { Location3DIcon } from './components/Location3DIcon';

export function registerLocationsModule() {
  UIRegistry.registerRoute({
    path: '/locations/:id/360',
    title: 'Location 360',
    element: React.createElement(Location360View),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/locations/:id',
    title: 'Location 360 & Ledger',
    element: React.createElement(Location360View),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/warehouses/new',
    element: React.createElement(WarehouseFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/warehouses/:id/edit',
    element: React.createElement(WarehouseFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/location-types',
    element: React.createElement(LocationTypeList),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/location-tree',
    element: React.createElement(LocationTreeList),
    isProtected: true
  });

  // Register main menu item
  UIRegistry.registerNavItem({
    id: 'locations-main',
    label: 'Locations',
    path: '/location-tree',
    icon: React.createElement(Location3DIcon),
    section: 'main',
    bgGradient: 'transparent',
    sublabel: 'Sites & Warehouses'
  });

  UIRegistry.registerNavItem({
    id: 'locations-tree',
    label: 'Locations Tree',
    path: '/location-tree',
    icon: React.createElement('svg', {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
      React.createElement('circle', { cx: '12', cy: '5', r: '3' }),
      React.createElement('circle', { cx: '5', cy: '19', r: '3' }),
      React.createElement('circle', { cx: '19', cy: '19', r: '3' }),
      React.createElement('path', { d: 'M5 16v-3a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v3' }),
      React.createElement('path', { d: 'M12 8v8' })
    ),
    section: 'extended',
    parentId: 'locations-main'
  });

  UIRegistry.registerNavItem({
    id: 'locations-types',
    label: 'Location Types',
    path: '/location-types',
    icon: React.createElement('svg', {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
      React.createElement('rect', { x: '3', y: '3', width: '7', height: '9' }),
      React.createElement('rect', { x: '14', y: '3', width: '7', height: '5' }),
      React.createElement('rect', { x: '14', y: '12', width: '7', height: '9' }),
      React.createElement('rect', { x: '3', y: '16', width: '7', height: '5' })
    ),
    section: 'extended',
    parentId: 'locations-main'
  });
}
