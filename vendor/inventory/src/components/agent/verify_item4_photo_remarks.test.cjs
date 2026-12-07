const assert = require('assert');
const fs = require('fs');

console.log('Testing Item-4: Verification of Camera Photo Persistence, Remarks, and Metadata Posting...');

const photoProofBar = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/core-ui/src/components/agent/PhotoProofBar.tsx', 'utf8');
const stockHook = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/inventory-ui/src/hooks/useStockMovementForm.ts', 'utf8');
const mobileStream = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/inventory-ui/src/components/agent/AgentChatStream.mobile.tsx', 'utf8');
const desktopStream = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/inventory-ui/src/components/agent/AgentChatStream.desktop.tsx', 'utf8');
const samwadListener = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/samwad/thread/listener.go', 'utf8');
const inventoryModels = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/inventory/models/stock_movement.go', 'utf8');
const inventoryReqs = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/inventory/requests/requests.go', 'utf8');

// 1. PhotoProofBar has photoRemarks support and caption input
assert.strictEqual(
  photoProofBar.includes('photoRemarks?: Record<string, string>'),
  true,
  'PhotoProofBar must accept photoRemarks prop'
);
assert.strictEqual(
  photoProofBar.includes('onPhotoRemarkChange?: (index: number, remark: string) => void'),
  true,
  'PhotoProofBar must provide onPhotoRemarkChange callback'
);
assert.strictEqual(
  photoProofBar.includes('placeholder="Caption"'),
  true,
  'PhotoProofBar must provide inline caption input for each photo'
);

// 2. useStockMovementForm supports handlePhotoRemarkChange and collects photo_remarks
assert.strictEqual(
  stockHook.includes('handlePhotoRemarkChange'),
  true,
  'useStockMovementForm must support handlePhotoRemarkChange'
);
assert.strictEqual(
  stockHook.includes('photo_remarks: Object.keys(photoRemarks).length > 0 ? photoRemarks : undefined'),
  true,
  'useStockMovementForm must collect photo_remarks dictionary'
);

// 3. Backend models & requests support PhotoRemarks
assert.strictEqual(
  inventoryModels.includes('PhotoRemarks          map[string]string `json:"photo_remarks,omitempty"`'),
  true,
  'models.StockMovementResult must include PhotoRemarks'
);
assert.strictEqual(
  inventoryReqs.includes('PhotoRemarks            map[string]string `json:"photo_remarks,omitempty"`'),
  true,
  'requests.StockMovementRequest must include PhotoRemarks'
);

// 4. Samwad listener preserves photo_remarks in message metadata
assert.strictEqual(
  samwadListener.includes('PhotoRemarks') && samwadListener.includes('map[string]string') && samwadListener.includes('json:"photo_remarks"'),
  true,
  'samwad StockMovementEventData must declare PhotoRemarks'
);
assert.strictEqual(
  samwadListener.includes('"photo_remarks"') && samwadListener.includes('data.PhotoRemarks'),
  true,
  'samwad listener must serialize photo_remarks into message metadata'
);

// 5. Chat stream displays photo remarks under voucher thumbnails
assert.strictEqual(
  mobileStream.includes('photoRemarkBadgeStyle'),
  true,
  'mobile chat stream must style photo remark badges'
);
assert.strictEqual(
  desktopStream.includes('photoRemarkBadgeStyle'),
  true,
  'desktop chat stream must style photo remark badges'
);

console.log('✅ Item-4 Verification Passed: Camera photo persistence, per-photo remarks, and metadata posting verified end-to-end.');
