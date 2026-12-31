import React from 'react';

export interface GeeksmanOSHoveredModule {
  name: string;
  category: string;
  glow: string;
  x: number;
  y: number;
}

export function getGeeksmanOSTooltipStyle(
  hoveredModule: GeeksmanOSHoveredModule,
  isLight: boolean,
): React.CSSProperties {
  return {
    position: 'absolute',
    left: `${hoveredModule.x}px`,
    top: `${hoveredModule.y - 36}px`,
    transform: 'translateX(-50%)',
    pointerEvents: 'none',
    zIndex: 9999,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '2px',
    background: isLight ? 'rgba(255, 255, 255, 0.96)' : 'rgba(15, 23, 42, 0.94)',
    backdropFilter: 'blur(10px)',
    border: `1px solid ${hoveredModule.glow}`,
    borderRadius: '9999px',
    padding: '4px 12px',
    boxShadow: `0 8px 24px rgba(0, 0, 0, 0.45), 0 0 16px ${hoveredModule.glow}`,
    fontFamily: "'Outfit', 'Inter', -apple-system, sans-serif",
  };
}

export interface GeeksmanOSLoaderProps {
  fullscreen?: boolean;
  appName?: string;
  tagline?: string;
  statusMessage?: string;
  statusList?: string[];
  theme?: 'cosmic' | 'light' | 'dark' | 'green';
  backgroundColor?: string;
  minHeight?: string | number;
  scale?: number;
  style?: React.CSSProperties;
}

export interface GeeksmanOSParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  scatterX: number;
  scatterY: number;
  targetX: number;
  targetY: number;
  radius: number;
  color: string;
  alpha: number;
  baseAlpha: number;
  pulseSpeed: number;
  pulsePhase: number;
  isShape: boolean;
  isCenterLogo?: boolean;
  iconId?: string;
}

export interface IconLayoutMeta {
  id: string;
  name: string;
  category: string;
  ring: 1 | 2;
  angle: number;
  glow: string;
}

export const ICON_METAS: IconLayoutMeta[] = [
  { id: 'locations', name: 'Locations & Warehouses', category: 'Inventory Node', ring: 1, angle: 0, glow: '#10B981' },
  { id: 'catalogue', name: 'Product Catalogue', category: 'Master Data', ring: 1, angle: 45, glow: '#EC4899' },
  { id: 'accounts', name: 'Financial Accounts & Ledgers', category: 'Finance Core', ring: 1, angle: 90, glow: '#34D399' },
  { id: 'contacts', name: 'Contacts & Parties', category: 'Entity Hub', ring: 1, angle: 135, glow: '#F59E0B' },
  { id: 'invoices', name: 'Invoices & Billing', category: 'Commercial Ops', ring: 1, angle: 180, glow: '#06B6D4' },
  { id: 'dashboard', name: 'Dashboard Analytics', category: 'Intelligence', ring: 1, angle: 225, glow: '#3B82F6' },
  { id: 'sales', name: 'Sales & Quotations', category: 'Revenue Engine', ring: 1, angle: 270, glow: '#F43F5E' },
  { id: 'purchase', name: 'Purchase Orders', category: 'Procurement', ring: 1, angle: 315, glow: '#60A5FA' },
  { id: 'inventory', name: 'Inventory & Stock Control', category: 'Stock Matrix', ring: 2, angle: 15, glow: '#C084FC' },
  { id: 'crm', name: 'CRM & Pipeline', category: 'Client Lifecycle', ring: 2, angle: 60, glow: '#38BDF8' },
  { id: 'chat', name: 'Staff Chat & Comms', category: 'Live Broadcast', ring: 2, angle: 75, glow: '#60A5FA' },
  { id: 'pricing', name: 'Pricing & Rules Engine', category: 'Yield & Margin', ring: 2, angle: 105, glow: '#FB7185' },
  { id: 'wms', name: 'WMS Logistics', category: 'Fulfillment', ring: 2, angle: 150, glow: '#38BDF8' },
  { id: 'automations', name: 'Automations & Rules', category: 'Event Trigger', ring: 2, angle: 165, glow: '#38BDF8' },
  { id: 'settings', name: 'System Config', category: 'Governance', ring: 2, angle: 195, glow: '#E2E8F0' },
  { id: 'tenant', name: 'Tenant Onboarding', category: 'Organization', ring: 2, angle: 240, glow: '#34D399' },
  { id: 'hr', name: 'HR & People Hierarchy', category: 'Talent & Teams', ring: 2, angle: 255, glow: '#818CF8' },
  { id: 'backupsync', name: 'Backupsync & Cloud', category: 'Storage Mesh', ring: 2, angle: 285, glow: '#C084FC' },
  { id: 'requisitions', name: 'Requisitions & Indents', category: 'Material Demand', ring: 2, angle: 330, glow: '#2DD4BF' },
  { id: 'rfqs', name: 'RFQs & Quotes', category: 'Vendor Sourcing', ring: 2, angle: 345, glow: '#A78BFA' },
];
