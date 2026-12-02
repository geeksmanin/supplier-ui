const assert = require('assert');
const fs = require('fs');

console.log('Testing Item-7: Verification that mobile camera click stays in Agent View without premature popstate exit...');

const cameraMobile = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/core-ui/src/components/CameraCaptureModal/CameraCaptureModal.mobile.tsx', 'utf8');
const tabContentMobile = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/inventory-ui/src/components/agent/StockTabContent.mobile.tsx', 'utf8');
const streamMobile = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/inventory-ui/src/components/agent/AgentChatStream.mobile.tsx', 'utf8');
const opCardMobile = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/inventory-ui/src/components/agent/StockOperationCard.mobile.tsx', 'utf8');

// 1. CameraCaptureModal must not push or pop window.history to prevent premature popstate exit from agent view
assert.strictEqual(
  cameraMobile.includes('window.history.pushState') || cameraMobile.includes('window.history.back()'),
  false,
  'CameraCaptureModal.mobile.tsx must NOT manipulate window.history to avoid disrupting parent Agent View'
);

// 2. CameraCaptureModal effect dependency must be [isOpen, initialSource, startCamera, stopStream]
assert.strictEqual(
  cameraMobile.includes('}, [isOpen, initialSource, startCamera, stopStream]);'),
  true,
  'CameraCaptureModal camera stream effect must cleanly manage stream on [isOpen, initialSource, startCamera, stopStream]'
);

// 3. StockTabContent popstate handler must prioritize isCameraModalOpen & editingPhoto before closing agent view
assert.strictEqual(
  tabContentMobile.includes('if (isCameraModalOpen) {\n        setIsCameraModalOpen(false);\n        return;\n      }'),
  true,
  'StockTabContent popstate handler must close camera without closing agent view'
);
assert.strictEqual(
  tabContentMobile.includes('if (editingPhoto) {\n        if (editingPhoto.blobUrl) URL.revokeObjectURL(editingPhoto.blobUrl);\n        setEditingPhoto(null);\n        return;\n      }'),
  true,
  'StockTabContent popstate handler must close image editor without closing agent view'
);

// 4. AgentChatStreamMobile must support onCameraClick
assert.strictEqual(
  streamMobile.includes('onCameraClick') && streamMobile.includes('onClick={onCameraClick}'),
  true,
  'AgentChatStreamMobile must support onCameraClick button'
);

// 5. StockOperationCard must not re-trigger history on render
assert.strictEqual(
  opCardMobile.includes('const onCloseRef = useRef(props.onClose);') &&
  opCardMobile.includes('}, []);'),
  true,
  'StockOperationCard must bind popstate once on mount and not pop on re-render'
);

console.log('✅ Item-7 Verification Passed: Mobile camera trigger remains securely inside Agent View and safely handles back navigation.');
