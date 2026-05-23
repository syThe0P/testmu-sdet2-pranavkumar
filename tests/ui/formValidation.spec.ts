import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { InventoryPage } from '../../pages/InventoryPage';
import { AUTH } from '../../config/env.config';

/**
 * Form Validation — UI Tests (SauceDemo checkout form)
 * Covers: required fields on checkout step 1, invalid data handling.
 */

test.describe('Checkout Form Validation', () => {
  test.beforeEach(async ({ page }) => {
    // Login and add an item so checkout is reachable
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(AUTH.username, AUTH.password);
    const inventoryPage = new InventoryPage(page);
    await inventoryPage.addItemToCart('Sauce Labs Backpack');
    await inventoryPage.cartIcon.click();
    await page.locator('[data-test="checkout"]').click();
    await page.waitForLoadState('domcontentloaded');
  });

  test('should display checkout step one form', async ({ page }) => {
    await expect(page).toHaveURL(/checkout-step-one/);
    await expect(page.locator('[data-test="firstName"]')).toBeVisible();
    await expect(page.locator('[data-test="lastName"]')).toBeVisible();
    await expect(page.locator('[data-test="postalCode"]')).toBeVisible();
  });

  test('should show error when first name is empty', async ({ page }) => {
    await page.locator('[data-test="continue"]').click();
    const error = page.locator('[data-test="error"]');
    await expect(error).toBeVisible();
    await expect(error).toContainText('First Name is required');
  });

  test('should show error when last name is empty', async ({ page }) => {
    await page.locator('[data-test="firstName"]').fill('Pranav');
    await page.locator('[data-test="continue"]').click();
    const error = page.locator('[data-test="error"]');
    await expect(error).toContainText('Last Name is required');
  });

  test('should show error when postal code is empty', async ({ page }) => {
    await page.locator('[data-test="firstName"]').fill('Pranav');
    await page.locator('[data-test="lastName"]').fill('Kumar');
    await page.locator('[data-test="continue"]').click();
    const error = page.locator('[data-test="error"]');
    await expect(error).toContainText('Postal Code is required');
  });

  test('should proceed to step 2 with all valid fields', async ({ page }) => {
    await page.locator('[data-test="firstName"]').fill('Pranav');
    await page.locator('[data-test="lastName"]').fill('Kumar');
    await page.locator('[data-test="postalCode"]').fill('110001');
    await page.locator('[data-test="continue"]').click();
    await expect(page).toHaveURL(/checkout-step-two/);
  });
});
