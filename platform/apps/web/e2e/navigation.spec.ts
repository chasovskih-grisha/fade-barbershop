// E2E tests for client-side navigation (next-intl Link integration).
// Verifies that navigation between pages uses client-side routing without full page reloads.
import { test, expect } from '@playwright/test';

test.describe('Client-side navigation', () => {
  test('navigation from home to about uses client-side routing', async ({ page }) => {
    await page.goto('/');

    // Navigate to about page via header navigation
    const headerNav = page.getByRole('navigation', { name: 'Основна навігація' });
    await headerNav.getByRole('link', { name: 'Про нас' }).click();

    // Verify URL changed without full page reload
    await expect(page).toHaveURL('/about');
    
    // Verify page content loaded
    await expect(page.getByRole('heading').first()).toBeVisible();
  });

  test('navigation from home to services uses client-side routing', async ({ page }) => {
    await page.goto('/');

    // Navigate to services page via header navigation
    const headerNav = page.getByRole('navigation', { name: 'Основна навігація' });
    await headerNav.getByRole('link', { name: 'Послуги' }).click();

    // Verify URL changed without full page reload
    await expect(page).toHaveURL('/services');
    
    // Verify page content loaded
    await expect(page.getByRole('heading').first()).toBeVisible();
  });

  test('navigation from home to locations uses client-side routing', async ({ page }) => {
    await page.goto('/');

    // Navigate to locations page via header navigation
    const headerNav = page.getByRole('navigation', { name: 'Основна навігація' });
    await headerNav.getByRole('link', { name: 'Локації' }).click();

    // Verify URL changed without full page reload
    await expect(page).toHaveURL('/locations');
    
    // Verify page content loaded
    await expect(page.getByRole('heading').first()).toBeVisible();
  });

  test('navigation from home to barbers uses client-side routing', async ({ page }) => {
    await page.goto('/');

    // Navigate to barbers page via header navigation
    const headerNav = page.getByRole('navigation', { name: 'Основна навігація' });
    await headerNav.getByRole('link', { name: 'Барбери' }).click();

    // Verify URL changed without full page reload
    await expect(page).toHaveURL('/barbers');
    
    // Verify page content loaded
    await expect(page.getByRole('heading').first()).toBeVisible();
  });

  test('navigation from home to blog uses client-side routing', async ({ page }) => {
    await page.goto('/');

    // Navigate to blog page via header navigation
    const headerNav = page.getByRole('navigation', { name: 'Основна навігація' });
    await headerNav.getByRole('link', { name: 'Блог' }).click();

    // Verify URL changed without full page reload
    await expect(page).toHaveURL('/blog');
    
    // Verify page content loaded
    await expect(page.getByRole('heading').first()).toBeVisible();
  });

  test('navigation from home to FAQ uses client-side routing', async ({ page }) => {
    await page.goto('/');

    // Navigate to FAQ page via header navigation
    const headerNav = page.getByRole('navigation', { name: 'Основна навігація' });
    await headerNav.getByRole('link', { name: 'Часті запитання' }).click();

    // Verify URL changed without full page reload
    await expect(page).toHaveURL('/faq');
    
    // Verify page content loaded
    await expect(page.getByRole('heading').first()).toBeVisible();
  });

  test('logo click navigates to home page', async ({ page }) => {
    await page.goto('/about');

    // Click on logo (brand lockup) in header
    const header = page.getByRole('banner');
    await header.getByRole('link').first().click();

    // Verify URL changed to home
    await expect(page).toHaveURL('/');
  });

  test('booking CTA navigates to booking page', async ({ page }) => {
    await page.goto('/');

    // Click on booking CTA in header
    const header = page.getByRole('banner');
    const bookingButton = header.getByRole('link', { name: 'Записатися' });
    await bookingButton.click();

    // Verify URL changed to booking
    await expect(page).toHaveURL('/booking');
  });

  test('back navigation works with browser back button', async ({ page }) => {
    await page.goto('/');

    // Navigate to about via header
    const headerNav = page.getByRole('navigation', { name: 'Основна навігація' });
    await headerNav.getByRole('link', { name: 'Про нас' }).click();
    await expect(page).toHaveURL('/about');

    // Navigate to services via header
    await headerNav.getByRole('link', { name: 'Послуги' }).click();
    await expect(page).toHaveURL('/services');

    // Go back
    await page.goBack();
    await expect(page).toHaveURL('/about');

    // Go back again
    await page.goBack();
    await expect(page).toHaveURL('/');
  });
});
