const fs = require('fs');
const path = require('path');
const assert = require('assert');

console.log('--- Verifying Desktop Master-Detail Auto-Selection ---');

const desktopViewPath = path.resolve(__dirname, 'PurchaseAgentView.desktop.tsx');
const code = fs.readFileSync(desktopViewPath, 'utf8');

// 1. Auto-selection effect must be present
assert.ok(
  code.includes('isOverviewMode') && code.includes('desktopMode !== \'stream\''),
  'PurchaseAgentView.desktop.tsx must have isOverviewMode state'
);

assert.ok(
  code.includes('if (!isSelectedDocInCurrentView)') && code.includes('setSelectedDoc(documents[0])'),
  'PurchaseAgentView.desktop.tsx must automatically select documents[0] when not in overview mode'
);

// 2. Segmented buttons must reset isOverviewMode and not clear selectedDoc
assert.ok(
  code.includes("setIsOverviewMode(false);\n                    setActiveTab('desk');"),
  'Desk segment button must set isOverviewMode(false) and setActiveTab'
);

assert.ok(
  code.includes("setIsOverviewMode(false);\n                    setActiveTab('orders');"),
  'Order segment button must set isOverviewMode(false) and setActiveTab'
);

assert.ok(
  code.includes("setIsOverviewMode(false);\n                    setActiveTab('invoices');"),
  'Invoice segment button must set isOverviewMode(false) and setActiveTab'
);

// 3. handleBackToDesk must set isOverviewMode(true) and selectedDoc(null)
assert.ok(
  code.includes('setIsOverviewMode(true)') && code.includes("setDesktopMode('stream')"),
  'handleBackToDesk must set isOverviewMode(true) so users can voluntarily inspect Pulse'
);

// 4. Clicking any doc in list or stream must reset overview mode
assert.ok(
  code.includes('setIsOverviewMode(false);\n    setDesktopMode(\'stream\');\n    setSelectedDoc(doc);'),
  'handleDocumentSelect must set isOverviewMode(false)'
);

console.log('🎉 Desktop Master-Detail Auto-Selection verified successfully!');
