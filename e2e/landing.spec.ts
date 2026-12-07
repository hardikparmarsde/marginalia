import { test, expect } from '@playwright/test';

test.describe('Landing page', () => {
  test('hero title and CTAs render', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /A collaborative notebook/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /Try the live demo/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /Read the case study/i })).toBeVisible();
  });

  test('nav links route correctly', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Case study' }).first().click();
    await expect(page).toHaveURL(/\/case-study/);
    await expect(page.getByRole('heading', { name: /Three problems worth writing down/i })).toBeVisible();
  });

  test('"Open the app" takes you to the editor', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /Open the app/i }).first().click();
    await expect(page).toHaveURL(/\/notes/);
  });
});
