import { test, expect } from '@playwright/test';

test.describe('Case study page', () => {
  test('renders three problems with result callouts', async ({ page }) => {
    await page.goto('/case-study');
    await expect(page.getByText('PROBLEM 01')).toBeVisible();
    await expect(page.getByText('PROBLEM 02')).toBeVisible();
    await expect(page.getByText('PROBLEM 03')).toBeVisible();
    const results = await page.getByText('result', { exact: false }).count();
    expect(results).toBeGreaterThanOrEqual(3);
  });

  test('back-to-landing link works', async ({ page }) => {
    await page.goto('/case-study');
    await page.getByText('Back to landing').click();
    await expect(page).toHaveURL('/');
  });
});
