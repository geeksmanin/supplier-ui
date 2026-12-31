const assert = require('assert');
const path = require('path');
const fs = require('fs');
const parser = require('@babel/parser');
const traverse = require('@babel/traverse').default || require('@babel/traverse');

console.log('=== Issue #307 / #130: Verifying Auto-Focus on Message Input Box on Group/Chat Click ===');

async function checkAST() {
  const desktopPath = path.resolve(__dirname, '../../comments-ui/packages/comments/src/components/whatsapp/WhatsAppChatRoom.desktop.tsx');
  const mobilePath = path.resolve(__dirname, '../../comments-ui/packages/comments/src/components/whatsapp/WhatsAppChatRoom.mobile.tsx');
  const homeDesktopPath = path.resolve(__dirname, '../src/pages/Home.desktop.tsx');

  // 1. Audit Desktop Chat Room
  console.log('1. Auditing Desktop WhatsAppChatRoom for auto-focus hooks and props...');
  const desktopCode = await fs.promises.readFile(desktopPath, 'utf8');
  const desktopAst = parser.parse(desktopCode, {
    sourceType: 'module',
    plugins: ['typescript', 'jsx'],
  });

  let desktopAutoFocusProp = false;
  let desktopFocusEventListener = false;
  let desktopChannelFocusEffect = false;

  traverse(desktopAst, {
    JSXOpeningElement(p) {
      if (p.node.name.name === 'WhatsAppRichInput') {
        for (const attr of p.node.attributes) {
          if (attr.type === 'JSXAttribute' && attr.name.name === 'autoFocus') {
            desktopAutoFocusProp = true;
          }
        }
      }
    },
    CallExpression(p) {
      const callee = p.node.callee;
      // Check event listener for samwad_focus_message_input
      if (callee.type === 'MemberExpression' && callee.property.name === 'addEventListener') {
        const arg0 = p.node.arguments[0];
        if (arg0 && arg0.type === 'StringLiteral' && arg0.value === 'samwad_focus_message_input') {
          desktopFocusEventListener = true;
        }
      }
      // Check useEffect focusing textInputRef on channelId
      if (callee.name === 'useEffect') {
        const deps = p.node.arguments[1];
        if (deps && deps.type === 'ArrayExpression') {
          const hasChannelIdDep = deps.elements.some(
            (el) => el && el.type === 'Identifier' && el.name === 'channelId'
          );
          if (hasChannelIdDep) {
            // Check if inside this effect body there is a call to focus textInputRef
            let callsFocus = false;
            p.traverse({
              CallExpression(innerP) {
                const innerCallee = innerP.node.callee;
                if (
                  innerCallee.type === 'MemberExpression' &&
                  (innerCallee.property.name === 'focus' || innerCallee.property.name === 'focusEditorAndPlaceCaretAtEnd')
                ) {
                  callsFocus = true;
                }
                if (innerCallee.type === 'Identifier' && innerCallee.name === 'focusEditorAndPlaceCaretAtEnd') {
                  callsFocus = true;
                }
              },
            });
            if (callsFocus) {
              desktopChannelFocusEffect = true;
            }
          }
        }
      }
    },
  });

  console.log('   - desktopAutoFocusProp:', desktopAutoFocusProp);
  console.log('   - desktopFocusEventListener:', desktopFocusEventListener);
  console.log('   - desktopChannelFocusEffect:', desktopChannelFocusEffect);

  assert.strictEqual(
    desktopAutoFocusProp,
    true,
    'WhatsAppChatRoom.desktop must pass autoFocus prop to WhatsAppRichInput'
  );
  assert.strictEqual(
    desktopFocusEventListener,
    true,
    'WhatsAppChatRoom.desktop must register window event listener for "samwad_focus_message_input"'
  );
  assert.strictEqual(
    desktopChannelFocusEffect,
    true,
    'WhatsAppChatRoom.desktop must have a useEffect on channelId that automatically focuses the message input'
  );

  // 2. Audit Mobile Chat Room
  console.log('2. Auditing Mobile WhatsAppChatRoom for auto-focus hooks, placeholder, and props...');
  const mobileCode = await fs.promises.readFile(mobilePath, 'utf8');
  const mobileAst = parser.parse(mobileCode, {
    sourceType: 'module',
    plugins: ['typescript', 'jsx'],
  });

  let mobileAutoFocusProp = false;
  let mobileFocusEventListener = false;
  let mobileChannelFocusEffect = false;
  let mobilePlaceholderCorrect = false;

  traverse(mobileAst, {
    JSXOpeningElement(p) {
      if (p.node.name.name === 'WhatsAppRichInput') {
        for (const attr of p.node.attributes) {
          if (attr.type === 'JSXAttribute' && attr.name.name === 'autoFocus') {
            mobileAutoFocusProp = true;
          }
          if (attr.type === 'JSXAttribute' && attr.name.name === 'placeholder') {
            if (attr.value && attr.value.type === 'StringLiteral' && attr.value.value === 'Type a message') {
              mobilePlaceholderCorrect = true;
            }
          }
        }
      }
    },
    CallExpression(p) {
      const callee = p.node.callee;
      if (callee.type === 'MemberExpression' && callee.property.name === 'addEventListener') {
        const arg0 = p.node.arguments[0];
        if (arg0 && arg0.type === 'StringLiteral' && arg0.value === 'samwad_focus_message_input') {
          mobileFocusEventListener = true;
        }
      }
      if (callee.name === 'useEffect') {
        const deps = p.node.arguments[1];
        if (deps && deps.type === 'ArrayExpression') {
          const hasChannelIdDep = deps.elements.some(
            (el) => el && el.type === 'Identifier' && el.name === 'channelId'
          );
          if (hasChannelIdDep) {
            let callsFocus = false;
            p.traverse({
              CallExpression(innerP) {
                const innerCallee = innerP.node.callee;
                if (
                  innerCallee.type === 'MemberExpression' &&
                  (innerCallee.property.name === 'focus' || innerCallee.property.name === 'focusEditorAndPlaceCaretAtEnd')
                ) {
                  callsFocus = true;
                }
                if (innerCallee.type === 'Identifier' && innerCallee.name === 'focusEditorAndPlaceCaretAtEnd') {
                  callsFocus = true;
                }
              },
            });
            if (callsFocus) {
              mobileChannelFocusEffect = true;
            }
          }
        }
      }
    },
  });

  console.log('   - mobileAutoFocusProp:', mobileAutoFocusProp);
  console.log('   - mobileFocusEventListener:', mobileFocusEventListener);
  console.log('   - mobileChannelFocusEffect:', mobileChannelFocusEffect);
  console.log('   - mobilePlaceholderCorrect:', mobilePlaceholderCorrect);

  assert.strictEqual(
    mobileAutoFocusProp,
    true,
    'WhatsAppChatRoom.mobile must pass autoFocus prop to WhatsAppRichInput'
  );
  assert.strictEqual(
    mobileFocusEventListener,
    true,
    'WhatsAppChatRoom.mobile must register window event listener for "samwad_focus_message_input"'
  );
  assert.strictEqual(
    mobileChannelFocusEffect,
    true,
    'WhatsAppChatRoom.mobile must have a useEffect on channelId that automatically focuses the message input'
  );
  assert.strictEqual(
    mobilePlaceholderCorrect,
    true,
    'WhatsAppChatRoom.mobile must use placeholder "Type a message"'
  );

  // 3. Audit Home.desktop.tsx for click focus dispatch
  console.log('3. Auditing Home.desktop.tsx for samwad_focus_message_input event dispatch...');
  const homeCode = await fs.promises.readFile(homeDesktopPath, 'utf8');
  const homeAst = parser.parse(homeCode, {
    sourceType: 'module',
    plugins: ['typescript', 'jsx'],
  });

  let homeDispatchesFocus = false;
  traverse(homeAst, {
    CallExpression(p) {
      const callee = p.node.callee;
      if (callee.type === 'MemberExpression' && callee.property.name === 'dispatchEvent') {
        const arg0 = p.node.arguments[0];
        if (arg0 && arg0.type === 'NewExpression' && arg0.callee.name === 'CustomEvent') {
          const evtType = arg0.arguments[0];
          if (evtType && evtType.type === 'StringLiteral' && evtType.value === 'samwad_focus_message_input') {
            homeDispatchesFocus = true;
          }
        }
      }
    },
  });

  console.log('   - homeDispatchesFocus:', homeDispatchesFocus);
  assert.strictEqual(
    homeDispatchesFocus,
    true,
    'Home.desktop.tsx must dispatch "samwad_focus_message_input" when a channel is clicked'
  );

  console.log('\n🎉 ALL AUTO-FOCUS VERIFICATION CHECKS PASSED! ✅');
}

checkAST().catch((err) => {
  console.error('\n❌ REPRODUCTION / VERIFICATION ASSERTION FAILED:');
  console.error(err.message);
  process.exit(1);
});
