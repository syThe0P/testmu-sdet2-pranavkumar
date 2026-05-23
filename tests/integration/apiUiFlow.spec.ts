import { test, expect } from '@playwright/test';
import { ApiClient } from '../../utils/apiClient';
import { LoginPage } from '../../pages/LoginPage';
import { InventoryPage } from '../../pages/InventoryPage';
import { CartPage } from '../../pages/CartPage';
import { assertStatusCode } from '../../utils/assertions';
import { API_BASE_URL, AUTH } from '../../config/env.config';

/**
 * Integration Tests — API + UI combined flows.
 *
 * Pattern: use the API to verify backend health / create state,
 * then assert the UI reflects the expected outcome.
 */

test.describe('Integration: API health check → UI login', () => {
  test('API is alive and UI login succeeds in the same session', async ({ page, request }) => {
    // Step 1 — API: verify backend responds
    const client = new ApiClient(request, API_BASE_URL);
    const { response } = await client.get('/users/1');
    await assertStatusCode(response, 200);
    const user = await response.json();
    expect(user.data.id).toBe(1);

    // Step 2 — UI: login and reach inventory
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(AUTH.username, AUTH.password);
    await expect(page).toHaveURL(/inventory/);
  });
});

test.describe('Integration: API token → UI session (parallel auth check)', () => {
  test('API login returns valid token while UI session is active', async ({ page, request }) => {
    // Establish UI session
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(AUTH.username, AUTH.password);
    await expect(page).toHaveURL(/inventory/);

    // Simultaneously verify API auth works
    const client = new ApiClient(request, API_BASE_URL);
    const { response } = await client.post('/login', {
      email: 'eve.holt@reqres.in',
      password: 'pistol',
    });
    await assertStatusCode(response, 200);
    const { token } = await response.json();
    expect(token).toBeTruthy();

    // UI session should still be intact
    const inventoryPage = new InventoryPage(page);
    const count = await inventoryPage.getItemCount();
    expect(count).toBe(6);
  });
});

test.describe('Integration: Create via API → assert via UI', () => {
  test('POST user via API then verify API data shape is consistent for UI consumption', async ({
    page,
    request,
  }) => {
    const client = new ApiClient(request, API_BASE_URL);

    // Step 1 — Create a user via API
    const { response: createResp } = await client.post('/users', {
      name: 'Integration Tester',
      job: 'SDET',
    });
    await assertStatusCode(createResp, 201);
    const created = await createResp.json();
    expect(created.id).toBeTruthy();
    expect(created.name).toBe('Integration Tester');

    // Step 2 — Fetch the user list and confirm shape consistency
    const { response: listResp } = await client.get('/users', { params: { page: '1' } });
    await assertStatusCode(listResp, 200);
    const list = await listResp.json();
    expect(list).toHaveProperty('data');
    expect(Array.isArray(list.data)).toBe(true);
    expect(list.total).toBeGreaterThan(0);

    // Step 3 — UI: login and navigate to confirm the app is serving data
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(AUTH.username, AUTH.password);
    const inventoryPage = new InventoryPage(page);
    await inventoryPage.addItemToCart('Sauce Labs Backpack');
    const cartCount = await inventoryPage.getCartCount();
    expect(cartCount).toBe(1);
  });
});

test.describe('Integration: Full add-to-cart and checkout flow', () => {
  test('add item via UI, verify cart, proceed to checkout', async ({ page, request }) => {
    // API health check first
    const client = new ApiClient(request, API_BASE_URL);
    const { response } = await client.get('/users');
    await assertStatusCode(response, 200);

    // Full UI flow
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(AUTH.username, AUTH.password);

    const inventoryPage = new InventoryPage(page);
    await inventoryPage.addItemToCart('Sauce Labs Backpack');
    await inventoryPage.addItemToCart('Sauce Labs Bike Light');
    expect(await inventoryPage.getCartCount()).toBe(2);

    await inventoryPage.cartIcon.click();
    const cartPage = new CartPage(page);
    const cartItems = await cartPage.getCartItemCount();
    expect(cartItems).toBe(2);

    await cartPage.proceedToCheckout();
    await expect(page).toHaveURL(/checkout-step-one/);
  });
});
