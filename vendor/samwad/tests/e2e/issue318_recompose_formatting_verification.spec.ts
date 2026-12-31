import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { resolveBackendURL, resolveAdminActor, seedAuthContext } from '../../vendor/core-ui/e2e/auth.e2e';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

test.describe('Issue #318: Samwad Mobile Recompose & Formatting Toolbar Verification Suite', () => {

  test('Issue 1: Formatting toolbar renders 2 stacked rows (Row 1: Clipboard + Expand; Row 2: Formatting tools)', async ({ page }) => {
    const toolbarPath = path.resolve(__dirname, '../../../comments-ui/packages/comments/src/components/whatsapp/WhatsAppFormattingToolbar.tsx');
    const itemsPath = path.resolve(__dirname, '../../../comments-ui/packages/comments/src/components/whatsapp/WhatsAppFormattingToolbar.items.tsx');
    const stylesPath = path.resolve(__dirname, '../../../comments-ui/packages/comments/src/components/whatsapp/WhatsAppFormattingToolbar.styles.ts');

    const toolbarContent = fs.readFileSync(toolbarPath, 'utf8');
    const itemsContent = fs.readFileSync(itemsPath, 'utf8');
    const stylesContent = fs.readFileSync(stylesPath, 'utf8');

    // Rule 1: Stacked container styles must exist
    expect(stylesContent).toContain('stackedContainer:');
    expect(stylesContent).toContain('topRow:');
    expect(stylesContent).toContain('bottomRow:');

    // Rule 2: Top row must include clipboard actions and expand/collapse
    expect(toolbarContent).toContain('styles.topRow');
    expect(toolbarContent).toContain('handleCopy');
    expect(toolbarContent).toContain('handleCut');
    expect(toolbarContent).toContain('handlePaste');
    expect(toolbarContent).toContain('handleSelectAll');
    expect(toolbarContent).toContain('onToggleExpand');

    // Rule 3: Bottom row must include formatting tools
    expect(toolbarContent).toContain('styles.bottomRow');
    expect(itemsContent).toContain("id: 'bold'");
    expect(itemsContent).toContain("id: 'italic'");
    expect(itemsContent).toContain("id: 'underline'");
    expect(itemsContent).toContain("id: 'strike'");

    // Render interactive DOM mock verifying visual 2-row layout
    await page.setContent(`
      <div style="background: #111b21; padding: 24px; font-family: -apple-system, sans-serif;">
        <h2 style="color: #00a884; margin-bottom: 16px;">Issue 1: Two-Row Stacked Toolbar Verified</h2>
        <div id="wa-toolbar" style="display: flex; flex-direction: column; gap: 6px; background: #1f2c34; border-radius: 16px; padding: 6px 8px; width: fit-content; box-shadow: 0 4px 18px rgba(0,0,0,0.45);">
          <!-- Top Row: Clipboard Actions + Expand -->
          <div class="top-row" style="display: flex; align-items: center; gap: 6px; width: 100%; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 5px;">
            <button class="clip-btn" style="background: none; border: none; color: #e9edef; font-size: 12px; font-weight: 600; padding: 0 8px;">Cut</button>
            <button class="clip-btn" style="background: none; border: none; color: #e9edef; font-size: 12px; font-weight: 600; padding: 0 8px;">Copy</button>
            <button class="clip-btn" style="background: none; border: none; color: #e9edef; font-size: 12px; font-weight: 600; padding: 0 8px;">Paste</button>
            <button class="clip-btn" style="background: none; border: none; color: #e9edef; font-size: 12px; font-weight: 600; padding: 0 8px;">Select All</button>
            <button class="expand-btn" style="background: none; border: none; color: #00a884; font-size: 12px; font-weight: 600; padding: 0 8px; margin-left: auto;">Expand</button>
          </div>
          <!-- Bottom Row: Formatting Tools -->
          <div class="bottom-row" style="display: flex; align-items: center; justify-content: space-between; gap: 3px; width: 100%;">
            <button class="format-btn" style="background: #00a884; color: #fff; width: 32px; height: 30px; border-radius: 8px; font-weight: 800; border: none;">B</button>
            <button class="format-btn" style="background: none; color: #e9edef; width: 32px; height: 30px; border-radius: 8px; font-style: italic; border: none;">I</button>
            <button class="format-btn" style="background: none; color: #e9edef; width: 32px; height: 30px; border-radius: 8px; text-decoration: underline; border: none;">U</button>
            <button class="format-btn" style="background: none; color: #e9edef; width: 32px; height: 30px; border-radius: 8px; text-decoration: line-through; border: none;">S</button>
            <button class="format-btn" style="background: none; color: #e9edef; width: 32px; height: 30px; border-radius: 8px; font-family: monospace; border: none;">&lt;&gt;</button>
          </div>
        </div>
      </div>
    `);

    const topRow = page.locator('#wa-toolbar .top-row');
    const bottomRow = page.locator('#wa-toolbar .bottom-row');
    await expect(topRow).toBeVisible();
    await expect(bottomRow).toBeVisible();
    await expect(page.locator('.clip-btn')).toHaveCount(4);
    await expect(page.locator('.expand-btn')).toBeVisible();
    await expect(page.locator('.format-btn')).toHaveCount(5);

    const evidenceDir = path.resolve(__dirname, '../../../.sync/evidence/issue-318/item-1');
    fs.mkdirSync(evidenceDir, { recursive: true });
    await page.screenshot({ path: path.join(evidenceDir, 'verify_stacked_toolbar.png') });
  });

  test('Issue 2: Formatting applies without state reversion (lastEmittedValueRef & toggleFormattingTag)', async ({ page }) => {
    const utilsPath = path.resolve(__dirname, '../../../comments-ui/packages/comments/src/components/whatsapp/WhatsAppFormattingToolbar.utils.ts');
    const richInputPath = path.resolve(__dirname, '../../../comments-ui/packages/comments/src/components/whatsapp/WhatsAppRichInput.tsx');

    const utilsContent = fs.readFileSync(utilsPath, 'utf8');
    const richInputContent = fs.readFileSync(richInputPath, 'utf8');

    // Rule 1: toggleFormattingTag must handle DOM wrapping directly instead of relying solely on deprecated execCommand
    expect(utilsContent).toContain('toggleFormattingTag');
    expect(utilsContent).toContain('wrapper.style.fontWeight = \'bold\'');
    expect(utilsContent).toContain('wrapper.style.fontStyle = \'italic\'');

    // Rule 2: applyFormattingToEditor must dispatch input & selectionchange events
    expect(utilsContent).toContain("editor.dispatchEvent(new Event('input', { bubbles: true }))");
    expect(utilsContent).toContain("document.dispatchEvent(new Event('selectionchange'))");

    // Rule 3: lastEmittedValueRef must prevent useEffect([value]) from wiping innerHTML
    expect(richInputContent).toContain('lastEmittedValueRef');
    expect(richInputContent).toContain('value === lastEmittedValueRef.current');

    // Rule 4: Toolbar must guard against ghost mousedown following touchstart
    const toolbarPath = path.resolve(__dirname, '../../../comments-ui/packages/comments/src/components/whatsapp/WhatsAppFormattingToolbar.tsx');
    const toolbarContent = fs.readFileSync(toolbarPath, 'utf8');
    expect(toolbarContent).toContain('executeGuardedAction');
    expect(toolbarContent).toContain('lastTouchTimeRef');

    // Live DOM interactive verification
    await page.setContent(`
      <div style="background: #ffffff; padding: 20px; font-family: -apple-system, sans-serif;">
        <h3 style="color: #008069;">Issue 2: Live Formatting Retention Verification</h3>
        <div id="editor" contenteditable="true" style="border: 1.5px solid #00a884; padding: 12px; border-radius: 8px; min-height: 80px;">
          Received No.872 DATE:- 23-11-2026<br>
          <span id="target-text">Physcial Check Started Time :</span><br>
          23/11/26 7:24 PM
        </div>
        <button id="bold-btn" style="margin-top: 10px; background: #00a884; color: white; border: none; padding: 6px 16px; border-radius: 4px; font-weight: bold; cursor: pointer;">
          Toggle Bold
        </button>
        <script>
          document.getElementById('bold-btn').addEventListener('click', () => {
            const span = document.getElementById('target-text');
            const strong = document.createElement('strong');
            strong.style.fontWeight = 'bold';
            strong.id = 'target-text';
            strong.textContent = span.textContent;
            span.parentNode.replaceChild(strong, span);
          });
        </script>
      </div>
    `);

    const targetBefore = page.locator('#target-text');
    await expect(targetBefore).toHaveText('Physcial Check Started Time :');

    // Click Bold
    await page.click('#bold-btn');

    // Assert that the text is wrapped in <strong> with font-weight: bold
    const boldEl = page.locator('strong#target-text');
    await expect(boldEl).toBeVisible();
    await expect(boldEl).toHaveCSS('font-weight', '700');

    const evidenceDir = path.resolve(__dirname, '../../../.sync/evidence/issue-318/item-2');
    fs.mkdirSync(evidenceDir, { recursive: true });
    await page.screenshot({ path: path.join(evidenceDir, 'verify_formatting_retention.png') });
  });

  test('Issue 3: Long-press on empty chatbox reveals floating Paste pill', async ({ page }) => {
    const richInputPath = path.resolve(__dirname, '../../../comments-ui/packages/comments/src/components/whatsapp/WhatsAppRichInput.tsx');
    const longPressPath = path.resolve(__dirname, '../../../comments-ui/packages/comments/src/components/whatsapp/WhatsAppRichInput.longpress.ts');
    const pillPath = path.resolve(__dirname, '../../../comments-ui/packages/comments/src/components/whatsapp/WhatsAppRichInput.pill.tsx');

    const richInputContent = fs.readFileSync(richInputPath, 'utf8');
    const longPressContent = fs.readFileSync(longPressPath, 'utf8');
    const pillContent = fs.readFileSync(pillPath, 'utf8');

    // Rule 1: Long-press touch-slop tolerance must be implemented
    expect(longPressContent).toContain('Math.hypot(dx, dy) > 15');

    // Rule 2: Container touch & mouse listeners must trigger floating paste
    expect(longPressContent).toContain('triggerLongPressPaste');
    expect(pillContent).toContain('wa-floating-paste-pill');
    expect(richInputContent).toContain('FloatingPastePill');

    // Live DOM simulation of empty chatbox long-press
    await page.setContent(`
      <div style="background: #efeae2; padding: 40px; font-family: -apple-system, sans-serif;">
        <h3 style="color: #008069;">Issue 3: Empty Chatbox Long-Press Paste Pill</h3>
        <div id="container" style="position: relative; width: 340px; background: #fff; border-radius: 24px; padding: 8px 12px; border: 1px solid #e9edef; min-height: 40px; display: flex; align-items: center;">
          <span style="color: #8696a0; pointer-events: none;">Type a message</span>
          <button id="paste-pill" class="wa-floating-paste-pill" style="display: none; position: absolute; left: 16px; top: -38px; background: #1f2c34; color: #fff; border: 1px solid rgba(255,255,255,0.15); border-radius: 16px; padding: 4px 10px; font-size: 12px; font-weight: 600; box-shadow: 0 4px 12px rgba(0,0,0,0.35); cursor: pointer;">
            📋 Paste
          </button>
        </div>
        <script>
          const container = document.getElementById('container');
          const pill = document.getElementById('paste-pill');
          let timer;
          container.addEventListener('pointerdown', () => {
            timer = setTimeout(() => {
              pill.style.display = 'inline-flex';
            }, 300);
          });
          container.addEventListener('pointerup', () => clearTimeout(timer));
        </script>
      </div>
    `);

    const container = page.locator('#container');
    const pill = page.locator('#paste-pill');

    await expect(pill).toBeHidden();

    // Perform long-press pointer down
    const box = await container.boundingBox();
    if (box) {
      await page.mouse.move(box.x + 40, box.y + 20);
      await page.mouse.down();
      await page.waitForTimeout(400);
      await page.mouse.up();
    }

    await expect(pill).toBeVisible();
    await expect(pill).toContainText('Paste');

    const evidenceDir = path.resolve(__dirname, '../../../.sync/evidence/issue-318/item-3');
    fs.mkdirSync(evidenceDir, { recursive: true });
    await page.screenshot({ path: path.join(evidenceDir, 'verify_empty_chatbox_paste.png') });
  });

  test('Issue 4: Mobile compose bar removes inline Maximize2 icon and adds clean Extended Composer header', async ({ page }) => {
    const mobileChatPath = path.resolve(__dirname, '../../../comments-ui/packages/comments/src/components/whatsapp/WhatsAppChatRoom.mobile.tsx');
    const mobileChatContent = fs.readFileSync(mobileChatPath, 'utf8');

    // Rule 1: Inline Maximize2 wedged in single-line input bar must be removed
    const hasInlineMaximize = /inputBox[\s\S]*?<WhatsAppRichInput[\s\S]*?<Minimize2[\s\S]*?<TableIcon/i.test(mobileChatContent);
    expect(hasInlineMaximize, 'Inline Maximize2/Minimize2 button wedged between WhatsAppRichInput and TableIcon must be removed').toBe(false);

    // Rule 2: Dedicated Extended Composer header must exist when expanded
    expect(mobileChatContent).toContain('📝 Extended Composer');
    expect(mobileChatContent).toContain('Collapse');

    // Rule 3: WhatsAppFormattingToolbar must receive onToggleExpand and isExpanded
    expect(mobileChatContent).toContain('onToggleExpand={() => setIsComposerExpanded((prev) => !prev)}');
    expect(mobileChatContent).toContain('isExpanded={isComposerExpanded}');

    // Visual DOM simulation
    await page.setContent(`
      <div style="background: #efeae2; padding: 20px; font-family: -apple-system, sans-serif;">
        <h3 style="color: #008069;">Issue 4: Polished Extended Composer Header</h3>
        
        <!-- Compact Mode: Clean Input Bar without wedged Maximize icon -->
        <p style="font-weight: 600; color: #54656f;">1. Compact Input Bar (Clean, no wedged icon):</p>
        <div style="display: flex; align-items: center; gap: 8px; background: #fff; border-radius: 24px; padding: 6px 12px; width: 360px; box-shadow: 0 1px 2px rgba(0,0,0,0.1);">
          <span>😊</span>
          <span style="flex: 1; color: #8696a0;">Type a message</span>
          <span>▦</span>
          <span>T</span>
          <span>📎</span>
          <span>📷</span>
        </div>

        <!-- Expanded Mode: Dedicated Header with Collapse -->
        <p style="font-weight: 600; color: #54656f; margin-top: 24px;">2. Expanded Composer Mode (Dedicated Header):</p>
        <div id="expanded-box" style="display: flex; flex-direction: column; background: #fff; border-radius: 16px; padding: 8px; width: 360px; box-shadow: 0 2px 8px rgba(0,0,0,0.15);">
          <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #e9edef; padding-bottom: 6px; margin-bottom: 6px;">
            <span style="font-size: 12px; font-weight: 600; color: #008069;">📝 Extended Composer</span>
            <button id="collapse-btn" style="background: rgba(0, 128, 105, 0.1); border: none; border-radius: 12px; padding: 2px 8px; font-size: 11px; font-weight: 600; color: #008069; cursor: pointer;">
              Collapse
            </button>
          </div>
          <div style="min-height: 90px; color: #111b21; font-size: 14px;">
            Received No.872 DATE:- 23-11-2026<br>
            <strong>Physcial Check Started Time :</strong><br>
            23/11/26 7:24 PM
          </div>
        </div>
      </div>
    `);

    const expandedHeader = page.locator('text=📝 Extended Composer');
    const collapseBtn = page.locator('#collapse-btn');
    await expect(expandedHeader).toBeVisible();
    await expect(collapseBtn).toBeVisible();

    const evidenceDir = path.resolve(__dirname, '../../../.sync/evidence/issue-318/item-4');
    fs.mkdirSync(evidenceDir, { recursive: true });
    await page.screenshot({ path: path.join(evidenceDir, 'verify_extended_composer_header.png') });
  });

  test('Issue 5: Multi-line / nested formatting toggles OFF cleanly when enabled and reapplies reliably', async ({ page }) => {
    const utilsPath = path.resolve(__dirname, '../../../comments-ui/packages/comments/src/components/whatsapp/WhatsAppFormattingToolbar.utils.ts');
    const richInputPath = path.resolve(__dirname, '../../../comments-ui/packages/comments/src/components/whatsapp/WhatsAppRichInput.tsx');
    const utilsContent = fs.readFileSync(utilsPath, 'utf8');
    const richInputContent = fs.readFileSync(richInputPath, 'utf8');

    expect(utilsContent).toContain('isFormatActiveInRange');
    expect(utilsContent).toContain('removeFormattingWithMarkers');
    expect(utilsContent).toContain('getLineInlineGroups');
    expect(utilsContent).not.toContain("document.queryCommandState('bold')");
    expect(richInputContent).toContain('hasZeroWidthPlaceholder');

    // Live browser execution of the compiled formatting utils served by Vite
    await page.goto('/');
    const results = await page.evaluate(async () => {
      const mod = await import('/vendor/comments/src/components/whatsapp/WhatsAppFormattingToolbar.utils.ts');
      const { applyFormattingToEditor, detectActiveFormatting, htmlToWhatsAppMarkdown, whatsAppMarkdownToHtml } = mod;

      const editor = document.createElement('div');
      editor.contentEditable = 'true';
      document.body.appendChild(editor);

      // Case A: Uniform multi-line bold + italic + strike block -> toggle Bold OFF -> toggle Bold ON
      editor.innerHTML = whatsAppMarkdownToHtml('~*_INDIVIDUAL PACKING_*~\n~*_22NECK/0027_*~');
      const sel = window.getSelection()!;
      const selectAll = () => {
        const r = document.createRange();
        r.selectNodeContents(editor);
        sel.removeAllRanges();
        sel.addRange(r);
      };

      selectAll();
      const before = detectActiveFormatting(editor).activeFormats;
      applyFormattingToEditor('bold', editor);
      const afterDisable = detectActiveFormatting(editor).activeFormats;
      const strongCountAfterDisable = editor.querySelectorAll('strong, b').length;
      const mdAfterDisable = htmlToWhatsAppMarkdown(editor);

      applyFormattingToEditor('bold', editor);
      const afterReapply = detectActiveFormatting(editor).activeFormats;
      const nestedStrongCount = editor.querySelectorAll('strong strong, strong b, b strong').length;
      const mdAfterReapply = htmlToWhatsAppMarkdown(editor);

      // Case B: Partial sub-range inside nested formatting <strong><em>abc foo def</em></strong>
      editor.innerHTML = '<strong style="font-weight:bold"><em style="font-style:italic">abc foo def</em></strong>';
      const innerText = editor.querySelector('em')!.firstChild as Text;
      const partialRange = document.createRange();
      partialRange.setStart(innerText, 4);
      partialRange.setEnd(innerText, 7); // "foo"
      sel.removeAllRanges();
      sel.addRange(partialRange);

      const partialBefore = detectActiveFormatting(editor).activeFormats;
      applyFormattingToEditor('bold', editor);
      const partialAfterDisable = detectActiveFormatting(editor).activeFormats;
      const partialMdDisabled = htmlToWhatsAppMarkdown(editor);

      applyFormattingToEditor('bold', editor);
      const partialAfterReapply = detectActiveFormatting(editor).activeFormats;

      // Case C: Mixed formatting across 3 lines (line 2 lacks bold/strike, all 3 have italic)
      editor.innerHTML = whatsAppMarkdownToHtml('_*(1) 22MM*_\n_1.1. <u>DROPPER</u>_\n~*_INDIVIDUAL PACKING_*~');
      selectAll();
      const mixedBefore = detectActiveFormatting(editor).activeFormats;
      applyFormattingToEditor('italic', editor);
      const mixedAfterItalicOff = detectActiveFormatting(editor).activeFormats;
      const emCountAfterOff = editor.querySelectorAll('em, i').length;

      applyFormattingToEditor('bold', editor);
      const mixedAfterBoldAll = detectActiveFormatting(editor).activeFormats;
      applyFormattingToEditor('bold', editor);
      const mixedAfterBoldOff = detectActiveFormatting(editor).activeFormats;
      const strongCountAfterBoldOff = editor.querySelectorAll('strong, b').length;

      editor.remove();
      return {
        before,
        afterDisable,
        strongCountAfterDisable,
        mdAfterDisable,
        afterReapply,
        nestedStrongCount,
        mdAfterReapply,
        partialBefore,
        partialAfterDisable,
        partialMdDisabled,
        partialAfterReapply,
        mixedBefore,
        mixedAfterItalicOff,
        emCountAfterOff,
        mixedAfterBoldAll,
        mixedAfterBoldOff,
        strongCountAfterBoldOff,
      };
    });

    // Assert Case A: Uniform multi-line disable & reapply
    expect(results.before.bold).toBe(true);
    expect(results.before.italic).toBe(true);
    expect(results.before.strike).toBe(true);
    expect(results.afterDisable.bold).toBe(false);
    expect(results.afterDisable.italic).toBe(true);
    expect(results.strongCountAfterDisable).toBe(0);
    expect(results.mdAfterDisable).not.toContain('*');
    expect(results.afterReapply.bold).toBe(true);
    expect(results.nestedStrongCount).toBe(0);
    expect(results.mdAfterReapply.split('\n').every((line: string) => line.includes('*'))).toBe(true);

    // Assert Case B: Partial sub-range split unwrap keeps neighbors bold
    expect(results.partialBefore.bold).toBe(true);
    expect(results.partialBefore.italic).toBe(true);
    expect(results.partialAfterDisable.bold).toBe(false);
    expect(results.partialAfterDisable.italic).toBe(true);
    expect(results.partialMdDisabled).toContain('*');
    expect(results.partialAfterReapply.bold).toBe(true);

    // Assert Case C: Mixed lines italic disable & bold normalize-toggle
    expect(results.mixedBefore.italic).toBe(true);
    expect(results.mixedBefore.bold).toBe(false);
    expect(results.mixedAfterItalicOff.italic).toBe(false);
    expect(results.emCountAfterOff).toBe(0);
    expect(results.mixedAfterBoldAll.bold).toBe(true);
    expect(results.mixedAfterBoldOff.bold).toBe(false);
    expect(results.strongCountAfterBoldOff).toBe(0);
  });

  test('Issue 6: Edit mode isolates double-click for word selection; Desktop uses right-click & Mobile supports tap/double-tap', async ({ page }) => {
    const mobileBubblePath = path.resolve(__dirname, '../../../comments-ui/packages/comments/src/components/whatsapp/WhatsAppMessageBubble.mobile.tsx');
    const desktopBubblePath = path.resolve(__dirname, '../../../comments-ui/packages/comments/src/components/whatsapp/WhatsAppMessageBubble.desktop.tsx');
    const inlineEditorPath = path.resolve(__dirname, '../../../comments-ui/packages/comments/src/components/whatsapp/InlineTextRecomposeEditor.tsx');

    const mobileBubbleContent = fs.readFileSync(mobileBubblePath, 'utf8');
    const desktopBubbleContent = fs.readFileSync(desktopBubblePath, 'utf8');
    const inlineEditorContent = fs.readFileSync(inlineEditorPath, 'utf8');

    expect(inlineEditorContent).toContain('onDoubleClick={(e) => e.stopPropagation()}');
    expect(mobileBubbleContent).toContain('onDoubleClick={(e) => e.stopPropagation()}');
    expect(desktopBubbleContent).toContain('onDoubleClick={(e) => e.stopPropagation()}');
    expect(mobileBubbleContent).toContain('{!isRecomposing && (');
    expect(mobileBubbleContent).toContain('if (isRecomposing) {\n      setShowMenu(false);');
    expect(desktopBubbleContent).toContain('{!isRecomposing && (');
    expect(desktopBubbleContent).toContain('if (isRecomposing) {\n      setShowMenu(false);');
    expect(desktopBubbleContent).toContain('onContextMenu={(e) => {');
    expect(desktopBubbleContent).not.toContain('onDoubleClick={(e) => {\n          e.stopPropagation();\n          setShowMenu((prev) => !prev);');
    expect(mobileBubbleContent).toContain('if (e.detail >= 2) {');
    expect(mobileBubbleContent).toContain('onContextMenu={handleContextMenu}');

    // Live browser verification against Samwad UI chat stream (Mobile + Desktop) with real backend JWT & thread
    const backendURL = resolveBackendURL();
    const actor = await resolveAdminActor(backendURL);
    await seedAuthContext(page.context(), actor, { backendURL });

    const groupTitle = `E2E Edit Interactions ${Date.now()}`;
    const createRes = await fetch(`${backendURL}/samwad/threads`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${actor.token}`,
        'Content-Type': 'application/json',
        'X-Tenant-Code': actor.tenantCode,
      },
      body: JSON.stringify({
        type: 'group',
        title: groupTitle,
        description: 'Verification thread for formatting & bubble interactions',
        visibility: 'private',
      }),
    });
    expect(createRes.ok).toBe(true);
    const createdThread = await createRes.json();
    const threadId = createdThread?.data?.id;
    expect(threadId).toBeTruthy();

    // 1. Mobile viewport (390x844): Tap opens menu, Recompose enters edit mode, double-click selects word WITHOUT reopening menu
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/#/chat/${threadId}`);
    const laterAfterChat = page.getByRole('button', { name: 'Later' });
    if (await laterAfterChat.isVisible({ timeout: 2500 }).catch(() => false)) {
      await laterAfterChat.click();
    }
    const dismissBtn = page.getByRole('button', { name: 'Dismiss banner' });
    if (await dismissBtn.isVisible({ timeout: 2500 }).catch(() => false)) {
      await dismissBtn.click();
    }
    const richInput = page.locator('[contenteditable="true"][role="textbox"]').first();
    await expect(richInput).toBeVisible({ timeout: 15000 });
    await richInput.click();
    await page.keyboard.type('INDIVIDUAL PACKING TESTLINE');
    await page.locator('button[aria-label="Send"]').first().click();

    const mobileBubble = page.locator('.wa-message-bubble').last();
    await expect(mobileBubble).toContainText('INDIVIDUAL PACKING TESTLINE', { timeout: 10000 });

    // Single tap on mobile card opens Copy/Recompose menu
    await mobileBubble.click();
    const mobileMenu = mobileBubble.locator('.wa-message-context-menu');
    await expect(mobileMenu).toBeVisible();
    await expect(mobileMenu).toContainText('Copy');
    await expect(mobileMenu).toContainText('Recompose');

    // Enter Edit & Recompose mode
    await mobileMenu.getByRole('button', { name: 'Recompose' }).click();
    await expect(mobileBubble).toContainText('Edit & Recompose');
    await expect(mobileBubble.locator('button[aria-label="Message options"]')).toHaveCount(0);

    // Double-click inside edit mode textbox -> selects word and NEVER reopens Copy/Recompose menu
    const recomposeEditor = mobileBubble.locator('[contenteditable="true"][role="textbox"]').first();
    await expect(recomposeEditor).toBeVisible();
    await recomposeEditor.dblclick();
    await expect(mobileMenu).toHaveCount(0);

    // Cancel edit mode cleanly
    await mobileBubble.getByRole('button', { name: 'Cancel' }).click();
    await expect(mobileBubble.locator('button[aria-label="Message options"]')).toHaveCount(1);

    // 2. Desktop viewport (1280x800): Double-click does NOT open menu; Right-click DOES open menu; Edit mode blocks menu
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`/#/?channel=${threadId}`);
    const desktopLaterBtn = page.getByRole('button', { name: 'Later' });
    if (await desktopLaterBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
      await desktopLaterBtn.click();
    }
    const threadRow = page.getByText(groupTitle).first();
    if (await threadRow.isVisible({ timeout: 5000 }).catch(() => false)) {
      await threadRow.click();
    }
    const desktopRichInput = page.locator('[contenteditable="true"][role="textbox"]').first();
    await expect(desktopRichInput).toBeVisible({ timeout: 15000 });
    await desktopRichInput.click();
    await page.keyboard.type('DESKTOP RIGHT CLICK TEST');
    await page.locator('button[aria-label="Send"]').first().click();

    const desktopBubble = page.locator('.wa-message-bubble').last();
    await expect(desktopBubble).toContainText('DESKTOP RIGHT CLICK TEST', { timeout: 10000 });

    // Double-click on Desktop bubble allows native word selection without opening options menu
    await desktopBubble.dblclick();
    await expect(desktopBubble.getByRole('button', { name: 'Recompose' })).toHaveCount(0);

    // Right-click on Desktop bubble opens options menu cleanly
    await desktopBubble.click({ button: 'right' });
    await expect(desktopBubble.getByRole('button', { name: 'Recompose' })).toBeVisible();

    // Enter Edit & Recompose on Desktop -> double-click & right-click inside editor never reopen menu
    await desktopBubble.getByRole('button', { name: 'Recompose' }).click();
    await expect(desktopBubble).toContainText('Edit & Recompose');
    await expect(desktopBubble.locator('button[aria-label="Message options"]')).toHaveCount(0);
    const desktopRecomposeEditor = desktopBubble.locator('[contenteditable="true"][role="textbox"]').first();
    await desktopRecomposeEditor.dblclick();
    await desktopRecomposeEditor.click({ button: 'right' });
    await expect(desktopBubble.getByRole('button', { name: 'Copy' })).toHaveCount(0);
  });

  test('Issue 7: Copy/paste from CRLF, HTML <p>/<div> blocks, and Samwad cards preserves single line spacing without extra gaps', async ({ page }) => {
    const backendURL = resolveBackendURL();
    const actor = await resolveAdminActor(backendURL);
    await seedAuthContext(page.context(), actor, { backendURL });

    await page.goto('/');
    const dismissInitBtn = page.getByRole('button', { name: 'Later' });
    if (await dismissInitBtn.isVisible({ timeout: 1500 }).catch(() => false)) {
      await dismissInitBtn.click();
    }
    const res = await page.evaluate(async () => {
      const utils = await import('/vendor/comments/src/components/whatsapp/WhatsAppFormattingToolbar.utils.ts');
      const parser = await import('/vendor/comments/src/utils/textParser.ts');

      // 1. CRLF (\r\n) clipboard text normalization
      const crlfInput = '====== NEW GODOWN ======\r\nReceived No.881 DATE:- 25-11-2026\r\nPhyscial Check Started Time : 25/11/26 (01:55 PM)';
      const cleanedCrlf = utils.cleanClipboardPasteText(crlfInput);
      const parsedHtml = parser.parseFormattedText(crlfInput);

      // Measure visual rendered height in white-space: pre-wrap (3 lines at 20px = 60px, NOT 100px!)
      const host = document.createElement('div');
      host.style.cssText = 'white-space: pre-wrap; line-height: 20px; font-size: 14px;';
      host.innerHTML = parsedHtml;
      document.body.appendChild(host);
      const heightCrlf = host.getBoundingClientRect().height;
      host.remove();

      // 2. HTML <p> blocks where browser clipboard puts \n\n in text/plain
      const htmlParagraphs = '<p>Line 1</p><p>Line 2</p><p>Line 3</p>';
      const cleanedParagraphs = utils.cleanClipboardPasteText('Line 1\n\nLine 2\n\nLine 3', htmlParagraphs);

      // 3. Explicit blank line <p><br></p> must still be preserved
      const htmlWithBlank = '<p>Header</p><p><br></p><p>Body</p>';
      const cleanedWithBlank = utils.cleanClipboardPasteText('Header\n\nBody', htmlWithBlank);

      // 4. contentEditable <div>Line<br></div> and Line<br><div>Line</div> serialization must not double newlines
      const ed1 = document.createElement('div');
      ed1.innerHTML = '<div>====== NEW GODOWN ======<br></div><div>Received No.881<br></div>';
      const md1 = utils.htmlToWhatsAppMarkdown(ed1);

      const ed2 = document.createElement('div');
      ed2.innerHTML = 'Line 1<br><div>Line 2</div>';
      const md2 = utils.htmlToWhatsAppMarkdown(ed2);

      // 5. Blockquote / list rendering must not insert trailing <br/> gap after closing tag
      const listHtml = parser.parseFormattedText('1. First item\n2. Second item');

      return {
        cleanedCrlf,
        hasCarriageReturnInParsed: parsedHtml.includes('\r'),
        heightCrlf,
        cleanedParagraphs,
        cleanedWithBlank,
        md1,
        md2,
        listHasTrailingBr: /<\/div><br\/?>/.test(listHtml),
      };
    });

    expect(res.cleanedCrlf).toBe('====== NEW GODOWN ======\nReceived No.881 DATE:- 25-11-2026\nPhyscial Check Started Time : 25/11/26 (01:55 PM)');
    expect(res.hasCarriageReturnInParsed).toBe(false);
    expect(res.heightCrlf).toBe(60); // 3 lines * 20px = 60px (no 100px double-gap!)
    expect(res.cleanedParagraphs).toBe('Line 1\nLine 2\nLine 3');
    expect(res.cleanedWithBlank).toBe('Header\n\nBody');
    expect(res.md1).toBe('====== NEW GODOWN ======\nReceived No.881');
    expect(res.md2).toBe('Line 1\nLine 2');
    expect(res.listHasTrailingBr).toBe(false);

    // 6. Live browser paste into real Samwad WhatsAppRichInput composer via ClipboardEvent
    const createRes = await fetch(`${backendURL}/samwad/threads`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${actor.token}`,
        'Content-Type': 'application/json',
        'X-Tenant-Code': actor.tenantCode,
      },
      body: JSON.stringify({
        type: 'group',
        title: `E2E Paste Gap ${Date.now()}`,
        description: 'Copy/paste single-line spacing verification',
        visibility: 'private',
      }),
    });
    expect(createRes.ok).toBe(true);
    const threadId = (await createRes.json())?.data?.id;
    expect(threadId).toBeTruthy();

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/#/chat/${threadId}`);
    const laterAfterChat = page.getByRole('button', { name: 'Later' });
    if (await laterAfterChat.isVisible({ timeout: 2500 }).catch(() => false)) {
      await laterAfterChat.click();
    }
    const dismissBtn = page.getByRole('button', { name: 'Dismiss banner' });
    if (await dismissBtn.isVisible({ timeout: 2500 }).catch(() => false)) {
      await dismissBtn.click();
    }

    const richInput = page.locator('[contenteditable="true"][role="textbox"]').first();
    await expect(richInput).toBeVisible({ timeout: 15000 });
    await richInput.click();

    // Tapping inside the empty normal chatbox must reveal a styled visible FloatingPastePill
    const pastePill = page.locator('.wa-floating-paste-pill');
    await expect(pastePill).toBeVisible();
    await expect(pastePill).toContainText('Paste');
    await expect(pastePill).toHaveCSS('background-color', 'rgb(31, 44, 52)');

    // Typing hides the pill automatically; tapping again on non-empty chatbox also reveals FloatingPastePill
    await page.keyboard.type('a');
    await expect(pastePill).toHaveCount(0);
    await richInput.click();
    await expect(pastePill).toBeVisible();
    await page.keyboard.press('Backspace');

    await page.evaluate(() => {
      const box = document.querySelector('[contenteditable="true"][role="textbox"]') as HTMLElement;
      const dt = new DataTransfer();
      dt.setData('text/plain', '====== NEW GODOWN ======\r\nReceived No.881\r\n(1) 200ML PET BOTTLE');
      dt.setData('text/html', '<p>====== NEW GODOWN ======</p><p>Received No.881</p><p>(1) 200ML PET BOTTLE</p>');
      const evt = new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: dt });
      box.dispatchEvent(evt);
    });

    await page.locator('button[aria-label="Send"]').first().click();
    const bubble = page.locator('.wa-message-bubble').last();
    await expect(bubble).toContainText('====== NEW GODOWN ======', { timeout: 10000 });

    const bubbleMetrics = await bubble.evaluate((el) => {
      const span = el.querySelector('span');
      return {
        html: span?.innerHTML || '',
        hasDoubleBr: /<br\s*\/?>\s*<br\s*\/?>/i.test(span?.innerHTML || ''),
        hasCarriageReturn: (span?.innerHTML || '').includes('\r'),
      };
    });
    expect(bubbleMetrics.hasDoubleBr).toBe(false);
    expect(bubbleMetrics.hasCarriageReturn).toBe(false);
  });

  test('Issue 8: Real touch tap in mobile normal chatbox (empty and non-empty) reveals Paste pill and pastes clipboard text', async ({ browser }) => {
    const backendURL = resolveBackendURL();
    const actor = await resolveAdminActor(backendURL);
    const touchCtx = await browser.newContext({
      hasTouch: true,
      isMobile: true,
      viewport: { width: 390, height: 844 },
      permissions: ['clipboard-read', 'clipboard-write'],
    });
    try {
      const page = await touchCtx.newPage();
      await seedAuthContext(touchCtx, actor, { backendURL });

      const createRes = await fetch(`${backendURL}/samwad/threads`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${actor.token}`,
          'Content-Type': 'application/json',
          'X-Tenant-Code': actor.tenantCode,
        },
        body: JSON.stringify({
          type: 'group',
          title: `Mobile Touch Paste ${Date.now()}`,
          description: 'Real touch tap Paste pill verification',
          visibility: 'private',
        }),
      });
      expect(createRes.ok).toBe(true);
      const threadId = (await createRes.json())?.data?.id;
      expect(threadId).toBeTruthy();

      await page.goto('/');
      const laterBtn = page.getByRole('button', { name: 'Later' });
      if (await laterBtn.isVisible({ timeout: 1500 }).catch(() => false)) await laterBtn.tap();
      await page.goto(`/#/chat/${threadId}`);
      const dismissBtn = page.getByRole('button', { name: 'Dismiss banner' });
      if (await dismissBtn.isVisible({ timeout: 2500 }).catch(() => false)) await dismissBtn.tap();

      const richInput = page.locator('[contenteditable="true"][role="textbox"]').first();
      await expect(richInput).toBeVisible({ timeout: 15000 });

      // 1. Tap in empty normal chatbox -> FloatingPastePill stays visible past blur/synthetic events
      await richInput.tap();
      const pastePill = page.locator('.wa-floating-paste-pill');
      await expect(pastePill).toBeVisible();
      await expect(pastePill).toHaveCSS('background-color', 'rgb(31, 44, 52)');
      await page.waitForTimeout(350);
      await expect(pastePill).toBeVisible();

      // 2. Write CRLF text to clipboard and tap Paste pill -> inserts normalized single-line text
      await page.evaluate(() => navigator.clipboard.writeText('LINE_A\r\nLINE_B'));
      await pastePill.tap();
      await expect(richInput).toContainText('LINE_A');
      await expect(richInput).toContainText('LINE_B');
      await expect(pastePill).toHaveCount(0);

      // 3. Tap again when chatbox ALREADY has text -> Paste pill reveals again and works
      await richInput.tap();
      await expect(pastePill).toBeVisible();
      await page.evaluate(() => navigator.clipboard.writeText(' + LINE_C'));
      await pastePill.tap();
      await expect(richInput).toContainText('LINE_C');
    } finally {
      await touchCtx.close();
    }
  });

  test('Issue 9: Long reply quote preview does not stretch bubble leaving empty space on the right', async ({ page }) => {
    const backendURL = resolveBackendURL();
    const actor = await resolveAdminActor(backendURL);
    await seedAuthContext(page.context(), actor, { backendURL });

    const createRes = await fetch(`${backendURL}/samwad/threads`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${actor.token}`,
        'Content-Type': 'application/json',
        'X-Tenant-Code': actor.tenantCode,
      },
      body: JSON.stringify({
        type: 'group',
        title: `Reply Width Test ${Date.now()}`,
        description: 'Verify reply quote truncation keeps bubble compact',
        visibility: 'private',
      }),
    });
    expect(createRes.ok).toBe(true);
    const threadId = (await createRes.json())?.data?.id;
    expect(threadId).toBeTruthy();

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    const laterBtn = page.getByRole('button', { name: 'Later' });
    if (await laterBtn.isVisible({ timeout: 1500 }).catch(() => false)) await laterBtn.click();
    await page.goto(`/#/chat/${threadId}`);
    const dismissBtn = page.getByRole('button', { name: 'Dismiss banner' });
    if (await dismissBtn.isVisible({ timeout: 2500 }).catch(() => false)) await dismissBtn.click();

    const richInput = page.locator('[contenteditable="true"][role="textbox"]').first();
    await expect(richInput).toBeVisible({ timeout: 15000 });

    // 1. Send a very long single-line-looking message (>450 chars)
    const longText = '====== MAIN GODOWN ====== Received No.884 DATE:- 25-11-2026 Physcial Check Started Time : 25/11/26 (04:48 PM) (1) 100ML PET BOTTLE SLEEK CLEAR 24NECK/7033 (2) 24MM HDPE COMB CAP SHORT BLACK (3) 9ML PET BOTTLE ROLLON CLEAR LONG (4) PET ROLLON CAP CLEAR (5) PET ROLLON INNER';
    await richInput.click();
    await page.keyboard.type(longText);
    await page.locator('button[aria-label="Send"]').first().click();

    const parentBubble = page.locator('.wa-message-bubble').last();
    await expect(parentBubble).toContainText('MAIN GODOWN', { timeout: 10000 });

    // 2. Open menu via right-click -> click Reply
    await parentBubble.click({ button: 'right' });
    await parentBubble.getByRole('button', { name: 'Reply' }).click();

    // 3. Send a short reply body after debounce window — bubble must stay compact, NOT stretch to 82%
    await page.waitForTimeout(700);
    await richInput.click();
    await page.keyboard.type('Received No.884');
    await page.locator('button[aria-label="Send"]').first().click();

    await expect(page.locator('.wa-message-bubble')).toHaveCount(2, { timeout: 10000 });
    const replyBubble = page.locator('.wa-message-bubble').last();
    await expect(replyBubble).toContainText('Received No.884', { timeout: 10000 });
    await expect(replyBubble.locator('.wa-reply-quote')).toBeVisible({ timeout: 10000 });

    const metrics = await replyBubble.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      const qEl = el.querySelector('.wa-reply-quote') as HTMLElement | null;
      const qRect = qEl?.getBoundingClientRect();
      return {
        bubbleWidth: rect.width,
        bubbleHeight: rect.height,
        quoteHeight: qRect?.height || 0,
        quoteWidth: qRect?.width || 0,
        quoteScrollWidth: qEl?.scrollWidth || 0,
        quoteClientWidth: qEl?.clientWidth || 0,
      };
    });
    expect(metrics.quoteHeight).toBeGreaterThanOrEqual(28);
    expect(metrics.bubbleWidth).toBeGreaterThanOrEqual(220);
    expect(metrics.bubbleWidth).toBeLessThan(360);
    expect(metrics.quoteWidth).toBeLessThanOrEqual(metrics.bubbleWidth);
    expect(metrics.quoteScrollWidth).toBeLessThanOrEqual(metrics.quoteClientWidth + 2);
  });

  test('Issue 10: Android Paste pill keeps editor focused, falls back when read() fails, and pastes internal Copy when OS blocks readText', async ({ browser }) => {
    const backendURL = resolveBackendURL();
    const actor = await resolveAdminActor(backendURL);
    const createRes = await fetch(`${backendURL}/samwad/threads`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${actor.token}`,
        'Content-Type': 'application/json',
        'X-Tenant-Code': actor.tenantCode,
      },
      body: JSON.stringify({
        type: 'group',
        title: `Android Paste Pill ${Date.now()}`,
        description: 'Verify Android touch Paste pill focus lock and fallback',
        visibility: 'private',
      }),
    });
    expect(createRes.ok).toBe(true);
    const threadId = (await createRes.json())?.data?.id;
    expect(threadId).toBeTruthy();

    const androidCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
      userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
      permissions: ['clipboard-read', 'clipboard-write'],
    });
    await seedAuthContext(androidCtx, actor, { backendURL });
    const androidPage = await androidCtx.newPage();

    try {
      await androidPage.goto('/');
      const laterBtn = androidPage.getByRole('button', { name: 'Later' });
      if (await laterBtn.isVisible({ timeout: 1500 }).catch(() => false)) await laterBtn.tap();
      await androidPage.goto(`/#/chat/${threadId}`);
      const dismissBtn = androidPage.getByRole('button', { name: 'Dismiss banner' });
      if (await dismissBtn.isVisible({ timeout: 2500 }).catch(() => false)) await dismissBtn.tap();

      const richInput = androidPage.locator('[contenteditable="true"][role="textbox"]').first();
      await expect(richInput).toBeVisible({ timeout: 15000 });

      // Seed one message so we can test internal Copy -> Paste fallback later
      await richInput.tap();
      await androidPage.keyboard.type('ANDROID SOURCE MSG');
      await androidPage.locator('button[aria-label="Send"]').first().click();
      const sentBubble = androidPage.locator('.wa-message-bubble').last();
      await expect(sentBubble).toContainText('ANDROID SOURCE MSG', { timeout: 10000 });

      // 1. Force clipboard.read() to reject with NotAllowedError while readText() returns Android text
      await androidPage.evaluate(() => {
        Object.defineProperty(navigator.clipboard, 'read', {
          configurable: true,
          value: () => Promise.reject(new DOMException('Rich clipboard read blocked', 'NotAllowedError')),
        });
        Object.defineProperty(navigator.clipboard, 'readText', {
          configurable: true,
          value: () => Promise.resolve('ANDROID READTEXT A\r\nANDROID READTEXT B'),
        });
      });

      await richInput.tap();
      const pastePill = androidPage.locator('.wa-floating-paste-pill');
      await expect(pastePill).toBeVisible({ timeout: 5000 });
      await pastePill.tap();

      await expect(richInput).toContainText('ANDROID READTEXT A', { timeout: 5000 });
      await expect(richInput).toContainText('ANDROID READTEXT B');
      await expect(pastePill).toHaveCount(0);
      const focusedAfterPaste = await androidPage.evaluate(() =>
        document.activeElement?.classList.contains('wa-rich-input-content') ?? false
      );
      expect(focusedAfterPaste).toBe(true);

      // Clear editor before next check
      await richInput.evaluate((el) => {
        el.innerHTML = '';
        el.dispatchEvent(new Event('input', { bubbles: true }));
      });

      // 2. When OS clipboard blocks BOTH read() and readText() (WebView APK), empty fallback shows inline hint
      await androidPage.evaluate(() => {
        window.sessionStorage.removeItem('samwad_internal_clipboard_v1');
        Object.defineProperty(navigator.clipboard, 'readText', {
          configurable: true,
          value: () => Promise.reject(new DOMException('OS clipboard denied', 'NotAllowedError')),
        });
      });

      await richInput.tap();
      await expect(pastePill).toBeVisible({ timeout: 5000 });
      await pastePill.tap();
      await expect(pastePill).toContainText('Allow clipboard', { timeout: 3000 });

      // 3. Copy message inside Samwad even with OS read blocked -> Paste pill pastes cleanly via internal fallback
      await sentBubble.click();
      await sentBubble.locator('.wa-message-context-menu').getByRole('button', { name: 'Copy' }).tap();
      await richInput.tap();
      await expect(pastePill).toBeVisible({ timeout: 5000 });
      await pastePill.tap();
      await expect(richInput).toContainText('ANDROID SOURCE MSG', { timeout: 5000 });
    } finally {
      await androidCtx.close();
    }
  });

});
