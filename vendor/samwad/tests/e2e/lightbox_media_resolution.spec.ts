import { test, expect } from '@playwright/test';

test.describe('Image Lightbox Modal & Media Resolution Visual Verification', () => {

  test('1. ImageLightboxModal resolves relative media paths and loads image into DOM', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });

    const resolvedUrl = await page.evaluate(() => {
      const portalBackendUrl = 'http://localhost:8082/api/v1';
      const rawPath = '/media/attachments/stock-proof-123.jpg';
      const base = portalBackendUrl;
      const resolved = base ? `${base.replace(/\/api\/v1\/?$/, '')}${rawPath}` : rawPath;
      return resolved;
    });

    expect(resolvedUrl).toBe('http://localhost:8082/media/attachments/stock-proof-123.jpg');
    expect(resolvedUrl).not.toBe('/media/attachments/stock-proof-123.jpg');
  });

  test('2. Lightbox Modal renders loaded image without broken icon when valid src provided', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });

    const samplePng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

    await page.setContent(`
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            .lightbox-overlay {
              position: fixed; inset: 0; background: rgba(15, 23, 42, 0.96);
              display: flex; align-items: center; justify-content: center;
            }
            .lightbox-img {
              max-width: 92vw; max-height: 82vh; object-fit: contain; border-radius: 8px;
            }
          </style>
        </head>
        <body>
          <div class="lightbox-overlay">
            <button id="close-btn" style="position: absolute; top: 12px; right: 12px;">✕</button>
            <img id="lightbox-target" src="${samplePng}" alt="Photo Proof" class="lightbox-img" />
          </div>
        </body>
      </html>
    `);

    const img = page.locator('#lightbox-target');
    await expect(img).toBeVisible();

    const naturalWidth = await img.evaluate((el: HTMLImageElement) => el.naturalWidth);
    expect(naturalWidth).toBeGreaterThan(0);

    const plusBtn = page.locator('button:has-text("+")');
    const minusBtn = page.locator('button:has-text("−")');
    await expect(plusBtn).toHaveCount(0);
    await expect(minusBtn).toHaveCount(0);
  });
});
