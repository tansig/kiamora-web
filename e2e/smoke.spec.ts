import { expect, test } from '@playwright/test';

test.describe('Milestone 1 smoke', () => {
  test('homepage renders the foundation shell', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Kiamora/i);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Foundations are in place');
  });

  test('unknown public routes render the not-found page', async ({ page }) => {
    await page.goto('/this-route-does-not-exist');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('could not find');
    await expect(page.getByRole('link', { name: /return to the homepage/i })).toBeVisible();
  });

  test('admin login shell renders with invite-only guidance', async ({ page }) => {
    await page.goto('/admin/login');
    await expect(page.getByRole('heading', { name: /administrator sign in/i })).toBeVisible();
    await expect(page.getByText(/invite-only/i)).toBeVisible();
  });
});
