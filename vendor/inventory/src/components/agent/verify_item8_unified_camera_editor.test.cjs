const assert = require('assert');
const fs = require('fs');

console.log('Testing Item-8: Verification of Unified Camera-with-Editor Component & Zero History Pollution...');

const cameraTypes = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/core-ui/src/components/CameraCaptureModal/CameraCaptureModal.types.ts', 'utf8');
const cameraMobile = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/core-ui/src/components/CameraCaptureModal/CameraCaptureModal.mobile.tsx', 'utf8');
const cameraDesktop = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/core-ui/src/components/CameraCaptureModal/CameraCaptureModal.desktop.tsx', 'utf8');
const imageEditorHook = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/core-ui/src/components/ImageEditor/useImageEditor.ts', 'utf8');
const imageEditorMobile = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/core-ui/src/components/ImageEditor/ImageEditorModal.mobile.tsx', 'utf8');
const stockCardMobile = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/inventory-ui/src/components/agent/StockOperationCard.mobile.tsx', 'utf8');
const stockTabMobile = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/inventory-ui/src/components/agent/StockTabContent.mobile.tsx', 'utf8');

// 1. CameraCaptureModalProps supports initialSource and enableEditor
assert.strictEqual(
  cameraTypes.includes('initialSource?:') && cameraTypes.includes('enableEditor?:'),
  true,
  'CameraCaptureModalProps must accept initialSource and enableEditor props'
);

// 2. CameraCaptureModal Mobile has ZERO window.history manipulation (zero pushState / back)
assert.strictEqual(
  cameraMobile.includes('window.history.pushState') || cameraMobile.includes('window.history.back()'),
  false,
  'CameraCaptureModal.mobile.tsx must NOT manipulate window.history (prevents slide-over popstate close)'
);

// 3. CameraCaptureModal provides dual source (Camera + Gallery)
assert.strictEqual(
  cameraMobile.includes('initialSource') && (cameraMobile.includes('galleryInputRef') || cameraMobile.includes('type="file"')),
  true,
  'CameraCaptureModal must support gallery image picking alongside live camera'
);

// 4. useImageEditor provides commitCrop for sequential effects on cropped image
assert.strictEqual(
  imageEditorHook.includes('commitCrop'),
  true,
  'useImageEditor must provide commitCrop to bake crop before applying other effects'
);

// 5. ImageEditorMobile integrates commitCrop
assert.strictEqual(
  imageEditorMobile.includes('commitCrop'),
  true,
  'ImageEditorModal.mobile.tsx must invoke commitCrop when switching tools or applying crop'
);

// 6. StockOperationCard has removed window.history.back() for image editor
assert.strictEqual(
  stockCardMobile.includes("modal === 'image-editor'") || stockCardMobile.includes("history.state?.modal === 'image-editor'"),
  false,
  'StockOperationCard.mobile.tsx must NOT contain image-editor history.back calls'
);

// 7. StockTabContent has removed window.history.back() for image editor
assert.strictEqual(
  stockTabMobile.includes("modal === 'image-editor'") || stockTabMobile.includes("history.state?.modal === 'image-editor'"),
  false,
  'StockTabContent.mobile.tsx must NOT contain image-editor history.back calls'
);

console.log('✅ Item-8 Verification Passed: Unified Camera-with-Editor component, sequential effects, and zero history pollution verified.');
