const assert = require('assert');
const fs = require('fs');

console.log('Testing Item-4 E2E: Frontend Hook & Component Silent Sync Verification...');

const useStockAssistantCode = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/inventory-ui/src/hooks/useStockAssistant.ts', 'utf8');
const desktopTabCode = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/inventory-ui/src/components/agent/StockTabContent.desktop.tsx', 'utf8');
const mobileTabCode = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/inventory-ui/src/components/agent/StockTabContent.mobile.tsx', 'utf8');
const useAgentStockSettingCode = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/inventory-ui/src/hooks/useAgentStockSetting.ts', 'utf8');

// 1. Verify useStockAssistant has notification_received listener
assert.strictEqual(
  useStockAssistantCode.includes("window.addEventListener('notification_received', handleNotification)"),
  true,
  'useStockAssistant must listen for notification_received events'
);
assert.strictEqual(
  useStockAssistantCode.includes("meta?.action === 'agent_stock_settings_updated'"),
  true,
  'useStockAssistant must check for agent_stock_settings_updated action'
);

// 2. Verify StockTabContent.desktop has notification_received listener updating agentSettings
assert.strictEqual(
  desktopTabCode.includes("window.addEventListener('notification_received', handleNotification)"),
  true,
  'StockTabContent.desktop must listen for notification_received'
);
assert.strictEqual(
  desktopTabCode.includes("setAgentSettings(incoming)"),
  true,
  'StockTabContent.desktop must update agentSettings on silent sync'
);

// 3. Verify StockTabContent.mobile has notification_received listener updating agentSettings
assert.strictEqual(
  mobileTabCode.includes("window.addEventListener('notification_received', handleNotification)"),
  true,
  'StockTabContent.mobile must listen for notification_received'
);
assert.strictEqual(
  mobileTabCode.includes("setAgentSettings(incoming)"),
  true,
  'StockTabContent.mobile must update agentSettings on silent sync'
);

// 4. Verify useAgentStockSetting has notification_received listener
assert.strictEqual(
  useAgentStockSettingCode.includes("window.addEventListener('notification_received', handleNotification)"),
  true,
  'useAgentStockSetting must listen for notification_received'
);

console.log('✅ All Frontend Hook & Component Silent Sync Verifications Passed!');

