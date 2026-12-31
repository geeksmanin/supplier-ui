const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const samwadDir = path.resolve(__dirname, '..');
const searchPaths = [
  samwadDir,
  path.resolve(samwadDir, '../../samwad-ui'),
  path.resolve(samwadDir, '../../../samwad-ui'),
];
const esbuildPath = require.resolve('esbuild', { paths: searchPaths });
const { buildSync } = require(esbuildPath);
const nodeModulesDir = esbuildPath.slice(0, esbuildPath.lastIndexOf('node_modules') + 'node_modules'.length);
const outFile = '/tmp/issue334_helpers_bundle.cjs';

const entryCode = `
export * from ${JSON.stringify(path.join(samwadDir, 'vendor/comments/src/components/whatsapp/messageBubbleHelpers.ts'))};
export * from ${JSON.stringify(path.join(samwadDir, 'vendor/comments/src/components/whatsapp/MessageBubbleFooter.tsx'))};
export * from ${JSON.stringify(path.join(samwadDir, 'src/utils/chatMessageMappers.ts'))};
`;

buildSync({
  stdin: {
    contents: entryCode,
    resolveDir: samwadDir,
    loader: 'ts',
  },
  bundle: true,
  platform: 'node',
  format: 'cjs',
  outfile: outFile,
  nodePaths: [nodeModulesDir],
  alias: {
    '@geeksman/core-ui': path.join(samwadDir, 'vendor/core-ui/src/index.ts'),
    '@geeksman/comments': path.join(samwadDir, 'vendor/comments/src/index.ts'),
  },
});

// Minimal browser globals for core-ui helpers imported transitively
if (typeof globalThis.localStorage === 'undefined') {
  globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
}
if (typeof globalThis.window === 'undefined') {
  globalThis.window = {
    location: { pathname: '/', search: '', hostname: 'localhost' },
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  };
}

const React = require(require.resolve('react', { paths: [nodeModulesDir] }));
const ReactDOMServer = require(require.resolve('react-dom/server', { paths: [nodeModulesDir] }));
const helpers = require(outFile);

try {
  // 1. resolveMessageTimeLabel formats ISO/epoch timestamps in 12h AM/PM and preserves already-formatted clock times
  const isoLabel = helpers.resolveMessageTimeLabel({
    id: 'm1',
    senderId: 'u1',
    senderName: 'Alice',
    content: 'hi',
    timestamp: '',
    createdAt: '2026-12-02T09:05:00Z',
    isSelf: false,
  });
  assert.match(isoLabel, /\d{1,2}:\d{2}\s?(AM|PM)/i, `Expected 12h AM/PM time, got ${isoLabel}`);

  const rawIsoTimestamp = helpers.resolveMessageTimeLabel({
    id: 'm2',
    senderId: 'u1',
    senderName: 'Alice',
    content: 'hi',
    timestamp: '2026-12-02T14:30:00Z',
    isSelf: true,
  });
  assert.match(rawIsoTimestamp, /\d{1,2}:\d{2}\s?(AM|PM)/i, `Expected formatted time from ISO timestamp, got ${rawIsoTimestamp}`);

  const preformatted = helpers.resolveMessageTimeLabel({
    id: 'm3',
    senderId: 'u1',
    senderName: 'Alice',
    content: 'hi',
    timestamp: '4:15 PM',
    isSelf: true,
  });
  assert.equal(preformatted, '4:15 PM');

  // 2. getBubbleVisualTheme handles reply tracking off vs pending (red) vs replied (green) vs reply-to-parent (neutral) vs discarded/internal precedence
  const disabledSelf = helpers.getBubbleVisualTheme({
    isDiscarded: false,
    isInternal: false,
    isSelf: true,
    trackReplyStatus: false,
    replyCount: 0,
    hasReplyTo: false,
  });
  assert.equal(disabledSelf.backgroundColor, '#D9FDD3');
  assert.equal(disabledSelf.replyState, 'neutral');

  const pendingTheme = helpers.getBubbleVisualTheme({
    isDiscarded: false,
    isInternal: false,
    isSelf: false,
    trackReplyStatus: true,
    replyCount: 0,
    hasReplyTo: false,
  });
  assert.equal(pendingTheme.backgroundColor, '#FEF2F2');
  assert.equal(pendingTheme.tailFill, '#FEF2F2');
  assert.equal(pendingTheme.replyState, 'pending');

  const repliedTheme = helpers.getBubbleVisualTheme({
    isDiscarded: false,
    isInternal: false,
    isSelf: false,
    trackReplyStatus: true,
    replyCount: 2,
    hasReplyTo: false,
  });
  assert.equal(repliedTheme.backgroundColor, '#DCFCE7');
  assert.equal(repliedTheme.tailFill, '#DCFCE7');
  assert.equal(repliedTheme.replyState, 'replied');

  const replyItselfTheme = helpers.getBubbleVisualTheme({
    isDiscarded: false,
    isInternal: false,
    isSelf: true,
    trackReplyStatus: true,
    replyCount: 0,
    hasReplyTo: true,
  });
  assert.equal(replyItselfTheme.replyState, 'pending');
  assert.equal(replyItselfTheme.backgroundColor, '#FEF2F2');
  assert.equal(replyItselfTheme.tailFill, '#FEF2F2');

  const incomingPendingQuoteTheme = helpers.getBubbleVisualTheme({
    isDiscarded: false,
    isInternal: false,
    isSelf: false,
    trackReplyStatus: true,
    replyCount: 0,
    hasReplyTo: true,
  });
  assert.equal(incomingPendingQuoteTheme.replyState, 'pending');
  assert.equal(incomingPendingQuoteTheme.backgroundColor, '#FEF2F2');
  assert.equal(incomingPendingQuoteTheme.tailFill, '#FEF2F2');

  // Render MessageBubbleFooter for both replied (blue reply count & word) and incoming unreplied quote message (Pending + blue 0 replies)
  const repliedFooterHtml = ReactDOMServer.renderToStaticMarkup(
    React.createElement(helpers.MessageBubbleFooter, {
      message: {
        id: 'm-replied',
        senderId: 'u1',
        senderName: 'Ajit',
        content: 'test',
        timestamp: '2:54 PM',
        isSelf: true,
        status: 'sent',
      },
      effectiveReplyCount: 1,
      trackReplyStatus: true,
      isDiscarded: false,
      isInternal: false,
      hasReplyTo: false,
    })
  );
  assert.match(repliedFooterHtml, /1 reply/);
  assert.match(repliedFooterHtml, /color:#1D4ED8/i);
  assert.match(repliedFooterHtml, /background-color:#DBEAFE/i);

  const incomingPendingFooterHtml = ReactDOMServer.renderToStaticMarkup(
    React.createElement(helpers.MessageBubbleFooter, {
      message: {
        id: 'm-sofiya',
        senderId: 'u2',
        senderName: 'SOFIYA',
        content: 'reply body',
        timestamp: '3:43 PM',
        isSelf: false,
        status: 'sent',
        replyToId: 'm-replied',
      },
      effectiveReplyCount: 0,
      trackReplyStatus: true,
      isDiscarded: false,
      isInternal: false,
      hasReplyTo: true,
    })
  );
  assert.match(incomingPendingFooterHtml, /Pending ·/);
  assert.match(incomingPendingFooterHtml, /0 replies/);
  assert.match(incomingPendingFooterHtml, /color:#1D4ED8/i);

  const discardedOverride = helpers.getBubbleVisualTheme({
    isDiscarded: true,
    isInternal: false,
    isSelf: false,
    trackReplyStatus: true,
    replyCount: 0,
    hasReplyTo: false,
  });
  assert.equal(discardedOverride.backgroundColor, '#F1F5F9');
  assert.equal(discardedOverride.replyState, 'neutral');

  // 3. buildReplyStats counts active replies, skips discarded replies, and takes max(local, backend)
  const stats = helpers.buildReplyStats([
    { id: 'p1', senderId: 'u1', senderName: 'A', content: 'Q1', timestamp: '10:00 AM', isSelf: false, replyCount: 0 },
    { id: 'p2', senderId: 'u1', senderName: 'A', content: 'Q2', timestamp: '10:01 AM', isSelf: false, replyCount: 3 },
    { id: 'r1', senderId: 'u2', senderName: 'B', content: 'Ans1', timestamp: '10:02 AM', isSelf: true, replyTo: { senderName: 'A', snippet: 'Q1', messageId: 'p1' } },
    { id: 'r2', senderId: 'u3', senderName: 'C', content: 'VoidAns', timestamp: '10:03 AM', isSelf: false, isDiscarded: true, replyTo: { senderName: 'A', snippet: 'Q1', messageId: 'p1' } },
    { id: 'r3', senderId: 'u2', senderName: 'B', content: 'Ans2', timestamp: '10:04 AM', isSelf: true, replyToId: 'p1' },
  ]);
  assert.deepEqual(stats.replyIdsByParent.get('p1'), ['r1', 'r3']);
  assert.equal(stats.getEffectiveReplyCount({ id: 'p1', replyCount: 0 }), 2);
  assert.equal(stats.getEffectiveReplyCount({ id: 'p2', replyCount: 3 }), 3);

  // 4. mapRawMessageToProps defaults server messages to 'sent' (Saved badge) and preserves replyCount & replyToId
  const mapped = helpers.mapRawMessageToProps(
    {
      id: 'srv-1',
      sender_id: 'u1',
      sender_name: 'Alice',
      text: 'Hello',
      created_at: '2026-12-02T11:20:00Z',
      reply_to_id: 'parent-9',
      reply_count: 4,
    },
    'thr-1'
  );
  assert.equal(mapped.status, 'sent');
  assert.equal(mapped.replyToId, 'parent-9');
  assert.equal(mapped.replyCount, 4);
  assert.match(mapped.timestamp, /\d{1,2}:\d{2}\s?(AM|PM)/i);

  console.log('ALL ISSUE 334 HELPER & MAPPER TESTS PASSED');
} finally {
  if (fs.existsSync(outFile)) fs.unlinkSync(outFile);
}
