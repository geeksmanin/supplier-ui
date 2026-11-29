const assert = require('assert');
const fs = require('fs');

console.log('Testing Item-6: Verification that camera photo capture stops at ImageEditorModal...');

const stockHook = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/inventory-ui/src/hooks/useStockMovementForm.ts', 'utf8');
const mobileCard = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/inventory-ui/src/components/agent/StockOperationCard.mobile.tsx', 'utf8');

// 1. handlePhotoUpload must NOT bypass image editor on camera captures
assert.strictEqual(
  stockHook.includes('!isDirectCamera'),
  false,
  'useStockMovementForm must NOT bypass image editor when capturing from camera'
);

// 2. handlePhotoUpload sets editingPhoto
assert.strictEqual(
  stockHook.includes('if (enableImageEditor !== false && files[0]) {\n      const file = files[0];\n      setEditingPhoto({\n        file,\n        blobUrl: URL.createObjectURL(file),\n        type: \'photo\',\n      });\n      return;\n    }'),
  true,
  'handlePhotoUpload must open ImageEditorModal by setting editingPhoto for photo capture'
);

// 3. handleBalancePhotoUpload sets editingPhoto
assert.strictEqual(
  stockHook.includes('type: \'balance_photo\',\n      });\n      return;\n    }'),
  true,
  'handleBalancePhotoUpload must open ImageEditorModal by setting editingPhoto for balance photo'
);

// 4. StockOperationCard renders ImageEditorModal when editingPhoto is set
assert.strictEqual(
  mobileCard.includes('<ImageEditorModal') && mobileCard.includes('editingPhoto'),
  true,
  'StockOperationCard must render ImageEditorModal when editingPhoto is present'
);

console.log('✅ Item-6 Verification Passed: Camera capture stops at photo editor for cropping, rotation, and annotations.');
