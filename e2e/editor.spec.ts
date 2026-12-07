import { test, expect } from '@playwright/test';

async function openFreshEditor(page: import('@playwright/test').Page) {
  await page.goto('/notes');
  await page.waitForURL(/\/notes\/doc_/, { timeout: 15_000 });
  // wait for the editor DOM to mount
  await page.locator('.ProseMirror').waitFor({ state: 'visible', timeout: 15_000 });
}

test.describe('Editor', () => {
  test('creates a doc, lets you type, persists the word count', async ({ page }) => {
    await openFreshEditor(page);
    await expect(page.getByText('Engineering').first()).toBeVisible();
    await page.locator('.ProseMirror').click();
    await page.keyboard.type('Hello from Playwright.');
    await expect(page.locator('.ProseMirror')).toContainText('Hello from Playwright.');
    await expect(page.getByText(/\d+ words/)).toBeVisible();
  });

  test('slash menu opens on /', async ({ page }) => {
    await openFreshEditor(page);
    await page.locator('.ProseMirror').click();
    await page.keyboard.press('End');
    await page.keyboard.press('Enter');
    await page.keyboard.type('/');
    await expect(page.getByText('Quick insert')).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText('Heading 1')).toBeVisible();
  });

  test('⌘K opens the command palette', async ({ page }) => {
    await openFreshEditor(page);
    // Click body first to ensure window-level listeners are active
    await page.locator('body').click({ position: { x: 10, y: 10 } });
    await page.keyboard.down('ControlOrMeta');
    await page.keyboard.press('KeyK');
    await page.keyboard.up('ControlOrMeta');
    await expect(page.getByPlaceholder('Type a command or search...')).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText('New document')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByPlaceholder('Type a command or search...')).not.toBeVisible();
  });

  test('new doc from ⌘K navigates to a new editor route', async ({ page }) => {
    await openFreshEditor(page);
    const initialUrl = page.url();
    await page.locator('body').click({ position: { x: 10, y: 10 } });
    await page.keyboard.down('ControlOrMeta');
    await page.keyboard.press('KeyK');
    await page.keyboard.up('ControlOrMeta');
    await page.getByText('New document').first().click();
    await page.waitForFunction(
      ([prev]) => window.location.href !== prev,
      [initialUrl],
      { timeout: 15_000 },
    );
    expect(page.url()).not.toBe(initialUrl);
  });

});
