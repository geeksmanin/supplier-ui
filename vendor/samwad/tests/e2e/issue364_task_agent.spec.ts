import { qaTest as test, expect } from '../../vendor/core-ui/e2e/qa.fixture';

const FREEFORM_STOCK_UPDATE = `Received Medical & Packaging Shipment Batch #977
Godown: MAIN GODOWN [NEWENTRY]
- Eco Green Tissue Paper Packet (SKU: 7031) | 120 PACKET | Re-pack 1 packet
- 1 OZ 25GM Chunam Dabha WithCap (SKU: 0062) | 160 PACKET | Check seal`;

const CUSTOM_NOTES_UPDATE = `Urgent Counter Dispatch Note - Box 44
Verify cold storage seal and barcode print before 6 PM`;

test.describe('Issue #397: Parser-Free WhatsApp Group Task Workflow E2E', () => {
  test('Create free-form Group Ticket, chat via WhatsApp thread, Edit Brief round-trip, Mark CHECKED, and Delete', async ({ qa }, testInfo) => {
    const isMobileViewport = testInfo.project.name.includes('mobile');
    const staff = await qa.openPortalAs('samwad-ui', 'admin', {
      viewport: isMobileViewport ? 'mobile' : 'desktop',
    });
    const page = staff.page;

    await qa.step('1. Open Group Tasks from Samwad Home without duplicate headers');
    const tasksEntry = page.getByText('Tasks', { exact: true }).first();
    await expect(tasksEntry).toBeVisible({ timeout: 20000 });
    await tasksEntry.click({ timeout: 20000 });
    await expect(page.getByTestId('pinned-task-action-chat')).toBeVisible({ timeout: 15000 });
    const isMobile = (page.viewportSize()?.width ?? 1280) < 768;
    if (isMobile) {
      await expect(page.getByRole('button', { name: 'Directory' })).toBeHidden();
    }

    await page.getByTestId('task-tag-filter-btn').click();
    await expect(page.getByTestId('task-tag-filter-menu')).toContainText('INCOMING REC STOCKS');
    await page.getByTestId('task-tag-filter-btn').click();

    await page.getByTestId('pinned-task-action-chat').click();
    await expect(page.getByTestId('today-summary-cards')).toContainText('TODAY');
    await expect(page.getByTestId('task-settings-btn')).toBeVisible();
    await page.getByTestId('task-settings-btn').click();
    await expect(page.getByTestId('task-settings-panel')).toContainText('INCOMING REC STOCKS');
    await page.getByPlaceholder(/New group tag/i).fill('DISPATCH');
    await page.getByTestId('add-tag-btn').click();
    await expect(page.getByTestId('task-settings-panel')).toContainText('DISPATCH');
    await page.getByTestId('task-settings-btn').click();

    await qa.step('2. Phase 1: Publish arbitrary free-form multi-line Group Ticket with Tag (Zero parser blocking)');
    await page.getByTestId('new-task-btn').first().click();
    await expect(page.getByTestId('inline-task-composer')).toBeVisible();
    // Ensure rigid parser preview no longer exists
    await expect(page.getByTestId('inline-parsed-preview')).toHaveCount(0);

    await page.getByTestId('inline-task-composer').getByTestId('task-tags-edit-btn').click();
    await page.getByTestId('inline-task-composer').getByTestId('task-tags-picker-menu').getByRole('button', { name: /INCOMING REC STOCKS/i }).click();
    await page.getByTestId('inline-task-composer').getByTestId('task-tags-edit-btn').click();

    await page.getByTestId('inline-task-composer').locator('textarea').fill(FREEFORM_STOCK_UPDATE);
    await page.getByTestId('inline-task-composer').getByRole('button', { name: /Create Group Ticket/i }).click();

    // Verify Group Ticket opens directly into WhatsAppChatRoom (isGroup=true) with Opening Brief card
    await expect(page.getByTestId('task-opening-brief-card')).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId('task-opening-brief-card')).toContainText('Eco Green Tissue Paper Packet');
    await expect(page.getByTestId('task-opening-brief-card')).toContainText('Chunam Dabha WithCap');
    await expect(page.getByTestId('task-tags-bar')).toContainText('INCOMING REC STOCKS');
    await expect(page.getByTestId('task-tags-bar')).not.toContainText('PAYMENT DUE BILLS');

    await page.getByTestId('task-tags-edit-btn').click();
    await expect(page.getByTestId('task-tags-picker-menu')).toContainText('RE-PACKED STOCKS');
    await page.getByTestId('task-tags-picker-menu').getByRole('button', { name: /RE-PACKED STOCKS/i }).click();
    await page.getByTestId('task-tags-edit-btn').click();
    await expect(page.getByTestId('task-tags-bar')).toContainText('RE-PACKED STOCKS');

    await qa.step('3. Chat & Reply directly on Task Brief inside real Samwad Group Thread via WhatsAppChatRoom');
    const chatInput = page.locator('[contenteditable="true"]').last();
    await chatInput.click();
    await page.keyboard.type('Checked Chunam Dabha cartons in Bora Room');
    await page.getByRole('button', { name: /^Send$/i }).click();
    await expect(page.getByText('Checked Chunam Dabha cartons in Bora Room').first()).toBeVisible({ timeout: 10000 });

    // Reply directly on the pinned Task Opening Brief Card like a normal chat message
    await page.getByTestId('task-brief-reply-btn').click();
    await expect(page.getByLabel('Cancel reply')).toBeVisible({ timeout: 5000 });
    await page.keyboard.type('Replying directly to this task brief');
    await page.getByRole('button', { name: /^Send$/i }).click();
    await expect(page.getByText('Replying directly to this task brief').first()).toBeVisible({ timeout: 10000 });
    await expect(page.locator('.wa-reply-quote').first()).toBeVisible({ timeout: 10000 });

    await qa.step('4. Phase 2: Edit Brief via WhatsApp menu, reload browser, and assert persistence');
    await page.locator('[title="Menu"], [aria-label="More"]').last().click();
    await page.getByRole('button', { name: /Edit Brief/i }).click();
    const modal = page.getByRole('dialog', { name: /Edit Group Brief/i });
    await expect(modal).toBeVisible();
    await modal.getByLabel(/Group Ticket Title/i).fill('Shipment Batch #977 - Bora Room');
    await modal.getByLabel(/Opening Brief/i).fill(CUSTOM_NOTES_UPDATE);
    await modal.getByRole('button', { name: /Save Changes/i }).click();
    await expect(modal).toBeHidden({ timeout: 10000 });

    await expect(page.getByTestId('task-opening-brief-card')).toContainText('Verify cold storage seal');

    // Reload browser to assert true backend persistence of Brief, Tags, and Samwad thread chat
    await page.reload({ waitUntil: 'domcontentloaded' });
    const listPinned = page.getByTestId('pinned-task-action-chat');
    if (!(await listPinned.isVisible({ timeout: 3000 }).catch(() => false))) {
      await expect(page.getByText('Tasks', { exact: true }).first()).toBeVisible({ timeout: 15000 });
      await page.getByText('Tasks', { exact: true }).first().click();
    }
    await expect(page.getByText('Shipment Batch #977 - Bora Room').first()).toBeVisible({ timeout: 15000 });
    await page.getByText('Shipment Batch #977 - Bora Room').first().click();

    await expect(page.getByTestId('task-opening-brief-card')).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId('task-opening-brief-card')).toContainText('Verify cold storage seal');
    await expect(page.getByTestId('task-tags-bar')).toContainText('RE-PACKED STOCKS');
    await expect(page.getByText('Checked Chunam Dabha cartons in Bora Room').first()).toBeVisible({ timeout: 15000 });
    await expect(page.getByText('Replying directly to this task brief').first()).toBeVisible({ timeout: 15000 });
    await expect(page.locator('.wa-reply-quote').first()).toBeVisible({ timeout: 15000 });

    await qa.step('5. Phase 3: Mark Working -> Mark CHECKED -> Verify Filter & Delete Group Ticket');
    await page.locator('[title="Menu"], [aria-label="More"]').last().click();
    await page.getByRole('button', { name: /Mark Working/i }).click();
    await expect(page.getByTestId('task-opening-brief-card')).toContainText(/Working/i, { timeout: 10000 });

    await page.locator('[title="Menu"], [aria-label="More"]').last().click();
    await page.getByRole('button', { name: /Mark CHECKED/i }).click();
    await page.getByRole('button', { name: /Yes, Mark CHECKED/i }).click();
    await expect(page.getByTestId('task-opening-brief-card')).toContainText(/CHECKED/i, { timeout: 10000 });

    if (isMobile) {
      await page.getByRole('button', { name: /^Back$/i }).first().click();
    }
    await page.getByRole('button', { name: /^Checked$/i }).click();
    await expect(page.getByText('Shipment Batch #977 - Bora Room').first()).toBeVisible();

    if (isMobile) {
      await page.getByText('Shipment Batch #977 - Bora Room').first().click();
    }
    await page.locator('[title="Menu"], [aria-label="More"]').last().click();
    await page.getByRole('button', { name: /Delete Group Ticket/i }).click();
    await page.getByRole('button', { name: /Yes, Delete/i }).click();

    await expect(page.getByText('Shipment Batch #977 - Bora Room')).toHaveCount(0, { timeout: 10000 });
    await page.reload({ waitUntil: 'domcontentloaded' });
    const reloadPinned = page.getByTestId('pinned-task-action-chat');
    if (!(await reloadPinned.isVisible({ timeout: 3000 }).catch(() => false))) {
      await expect(page.getByText('Tasks', { exact: true }).first()).toBeVisible({ timeout: 15000 });
      await page.getByText('Tasks', { exact: true }).first().click();
    }
    await expect(reloadPinned).toBeVisible({ timeout: 15000 });
    await expect(page.getByText('Shipment Batch #977 - Bora Room')).toHaveCount(0, { timeout: 10000 });

    await staff.page.close();
  });
});
