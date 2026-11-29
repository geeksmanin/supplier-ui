const fs = require('fs');
const path = require('path');
const assert = require('assert');

const desktopViewFile = path.resolve(__dirname, './PurchaseAgentView.desktop.tsx');
const desktopViewCode = fs.readFileSync(desktopViewFile, 'utf8');

console.log('--- Verifying Desktop Desk UI Polish ---');

// 1. Desktop view must NOT contain plain {idx + 1} index badge
assert.ok(
  !desktopViewCode.includes('{idx + 1}'),
  'PurchaseAgentView.desktop.tsx must NOT contain plain {idx + 1} circle index badges'
);

// 2. Desktop document cards must use 3D entity icons
assert.ok(
  desktopViewCode.includes('PurchaseOrder3DIcon') && desktopViewCode.includes('Invoices3DIcon'),
  'PurchaseAgentView.desktop.tsx must render 3D icons for POs and Invoices in document feed'
);

// 3. Issue #85: Switches (Desk, Order, Invoice) above search bar
assert.ok(
  desktopViewCode.includes('purchase-agent-segmented-wrap') &&
  desktopViewCode.includes("setActiveTab('desk')") &&
  desktopViewCode.includes("setActiveTab('orders')") &&
  desktopViewCode.includes("setActiveTab('invoices')"),
  'PurchaseAgentView.desktop.tsx must provide Desk, Order, and Invoice switches above search'
);

// 4. Issue #85: Sticky pinned + New card at top of list
assert.ok(
  desktopViewCode.includes('PurchaseAgentPinnedCreator') &&
  desktopViewCode.includes('onSelectNewPO') &&
  desktopViewCode.includes('onSelectNewInvoice'),
  'PurchaseAgentView.desktop.tsx must mount PurchaseAgentPinnedCreator with onSelectNewPO & onSelectNewInvoice'
);

// 5. Issue #85: Side panel creation with QuickPurchaseCard
assert.ok(
  desktopViewCode.includes('QuickPurchaseCard') &&
  desktopViewCode.includes("setDesktopMode('create_po')") &&
  desktopViewCode.includes("setDesktopMode('create_invoice')"),
  'PurchaseAgentView.desktop.tsx must open creation form in side panel'
);

// 6. Issue #85: Document details rendered in WhatsApp card style with action buttons
assert.ok(
  desktopViewCode.includes('approvePO') &&
  desktopViewCode.includes('directArrivePO') &&
  desktopViewCode.includes('approveInvoice') &&
  desktopViewCode.includes('PurchaseAgentStreamCard'),
  'PurchaseAgentView.desktop.tsx must render document details with operational action buttons and stream cards'
);

// 7. Issue #85: Structured document card header and semantic badge pills (No squished text / Tailwind dependency)
assert.ok(
  desktopViewCode.includes('purchase-desk-item-header') &&
  desktopViewCode.includes('purchase-desk-item-docnum') &&
  desktopViewCode.includes('purchase-desk-status-badge') &&
  desktopViewCode.includes('getStatusBadgeVariant'),
  'PurchaseAgentView.desktop.tsx must use dedicated semantic classes for document list item headers and status badges'
);

// 8. Issue #85: Right canvas structured detail layout
assert.ok(
  desktopViewCode.includes('purchase-desk-detail-canvas') &&
  desktopViewCode.includes('purchase-desk-detail-header-left') &&
  desktopViewCode.includes('purchase-desk-detail-title-row') &&
  desktopViewCode.includes('purchase-desk-action-bar') &&
  desktopViewCode.includes('purchase-desk-detail-body') &&
  desktopViewCode.includes('purchase-desk-detail-metrics'),
  'PurchaseAgentView.desktop.tsx must render structured detail header, action bar, and metric cards'
);

// 9. Stylesheet verification in PurchaseAgent.css
const cssFile = path.resolve(__dirname, './PurchaseAgent.css');
const cssCode = fs.readFileSync(cssFile, 'utf8');
assert.ok(
  cssCode.includes('.purchase-desk-status-badge.approved') &&
  cssCode.includes('.purchase-desk-item-docnum') &&
  cssCode.includes('.purchase-desk-detail-card') &&
  cssCode.includes('.purchase-desk-action-bar'),
  'PurchaseAgent.css must define complete semantic rules for document cards, badges, and action bars'
);

console.log('✅ Desktop desk UI polish verification passed!');

