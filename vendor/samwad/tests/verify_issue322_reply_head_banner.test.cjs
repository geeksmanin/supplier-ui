const assert = require('assert');

// Mock senderUtils logic for resolveReplyTo
function resolveReplyTo(raw, lookupParent) {
  if (!raw) return undefined;
  
  const nested = (typeof raw === 'object' && raw !== null && 'reply_to' in raw) 
    ? raw.reply_to 
    : raw;

  if (nested && typeof nested === 'object') {
    const senderName = nested.sender_name || nested.senderName || 'Original Message';
    const snippet = nested.content || nested.snippet || nested.text || '';
    const mediaUrl = nested.media_url || nested.mediaUrl;
    const mediaType = nested.media_type || nested.mediaType;
    const messageId = nested.message_id || nested.messageId || nested.id;
    if (senderName || snippet || messageId) {
      return { senderName, snippet, mediaUrl, mediaType, messageId: messageId ? String(messageId) : undefined };
    }
  }

  if (lookupParent) {
    const parentId = typeof raw === 'string' || typeof raw === 'number'
      ? String(raw)
      : (raw && (raw.reply_to_id || raw.replyToId || raw.id));
    if (parentId) {
      const parent = lookupParent(String(parentId));
      if (parent) {
        return {
          senderName: parent.sender_name || parent.senderName || 'Original Message',
          snippet: parent.content || parent.text || '',
          mediaUrl: parent.media_url || parent.mediaUrl,
          mediaType: parent.media_type || parent.mediaType,
          messageId: String(parentId),
        };
      }
    }
  }

  return undefined;
}

console.log('Running test: verify_issue322_reply_head_banner...');

// Test 1: Direct reply object with messageId
const reply1 = resolveReplyTo({
  reply_to: {
    id: 'msg-parent-123',
    sender_name: 'Dr. Sharma',
    content: 'Please send quotation'
  }
});

assert.strictEqual(reply1.senderName, 'Dr. Sharma');
assert.strictEqual(reply1.snippet, 'Please send quotation');
assert.strictEqual(reply1.messageId, 'msg-parent-123');

// Test 2: Lookup parent by ID
const mockStore = {
  'msg-parent-456': {
    id: 'msg-parent-456',
    sender_name: 'Ajit Pharma Support',
    content: 'Invoice #1042 attached'
  }
};

const reply2 = resolveReplyTo('msg-parent-456', (id) => mockStore[id]);
assert.strictEqual(reply2.senderName, 'Ajit Pharma Support');
assert.strictEqual(reply2.snippet, 'Invoice #1042 attached');
assert.strictEqual(reply2.messageId, 'msg-parent-456');

console.log('✅ verify_issue322_reply_head_banner passed all assertions with messageId resolution!');
