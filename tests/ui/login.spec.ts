import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { InventoryPage } from '../../pages/InventoryPage';
import { AUTH } from '../../config/env.config';
import users from '../../test-data/users.json';

/**
 * Login Flow — UI Tests (SauceDemo)
 * Covers: successful login, locked user, wrong credentials,
 *         empty fields, missing password, logout flow.
 * Runs on: Chromium, Firefox, WebKit (see playwright.config.ts).
 */

test.describe('Login Flow', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test('should display login page with all required elements', async ({ page }) => {
    await expect(page).toHaveTitle(/Swag Labs/i);
    await loginPage.assertVisible(loginPage.usernameInput);
    await loginPage.assertVisible(loginPage.passwordInput);
    await loginPage.assertVisible(loginPage.loginButton);
  });

  test('should login successfully with valid credentials', async ({ page }) => {
    await loginPage.login(AUTH.username, AUTH.password);
    await expect(page).toHaveURL(/inventory/);
    const inventoryPage = new InventoryPage(page);
    await inventoryPage.assertVisible(inventoryPage.inventoryList);
  });

  test('should show error for locked out user', async () => {
    await loginPage.login(AUTH.lockedUsername, AUTH.password);
    const error = await loginPage.getErrorMessage();
    expect(error).toContain('locked out');
  });

  test('should show error for wrong credentials', async () => {
    await loginPage.login('wrong_user', 'wrong_pass');
    const error = await loginPage.getErrorMessage();
    expect(error).toMatch(/do not match/i);
  });

  test('should show error when username is empty', async () => {
    await loginPage.login('', 'secret_sauce');
    const error = await loginPage.getErrorMessage();
    expect(error).toMatch(/Username is required/i);
  });

  test('should show error when password is empty', async () => {
    await loginPage.login('standard_user', '');
    const error = await loginPage.getErrorMessage();
    expect(error).toMatch(/Password is required/i);
  });

  test('should dismiss error message via close button', async () => {
    await loginPage.login('', '');
    await loginPage.assertVisible(loginPage.errorMessage);
    await loginPage.dismissError();
    await expect(loginPage.errorMessage).not.toBeVisible();
  });

  test('should logout and return to login page', async ({ page }) => {
    await loginPage.login(AUTH.username, AUTH.password);
    const inventoryPage = new InventoryPage(page);
    await inventoryPage.logout();
    await loginPage.assertUrl(/\/$/);
    await loginPage.assertVisible(loginPage.loginButton);
  });

  // Data-driven: all invalid user scenarios from test-data
  for (const u of users.invalidUsers) {
    test(`invalid login — ${u.description}`, async () => {
      await loginPage.login(u.username, u.password);
      const error = await loginPage.getErrorMessage();
      expect(error.length).toBeGreaterThan(0);
    });
  }
});
