import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { InventoryPage } from '../../pages/InventoryPage';
import { CartPage } from '../../pages/CartPage';
import { AUTH } from '../../config/env.config';

/**
 * Inventory / Dashboard — UI Tests (SauceDemo)
 * Covers: product listing, add to cart, remove from cart,
 *         sort by name/price, cart badge count, cart page.
 */

test.describe('Inventory Page', () => {
  let inventoryPage: InventoryPage;

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(AUTH.username, AUTH.password);
    inventoryPage = new InventoryPage(page);
  });

  test('should show 6 products after login', async () => {
    const count = await inventoryPage.getItemCount();
    expect(count).toBe(6);
  });

  test('should show page title as "Products"', async () => {
    await inventoryPage.assertText(inventoryPage.pageTitle, 'Products');
  });

  test('should add item to cart and update badge', async () => {
    await inventoryPage.addItemToCart('Sauce Labs Backpack');
    const count = await inventoryPage.getCartCount();
    expect(count).toBe(1);
  });

  test('should add multiple items and reflect correct badge count', async () => {
    await inventoryPage.addItemToCart('Sauce Labs Backpack');
    await inventoryPage.addItemToCart('Sauce Labs Bike Light');
    const count = await inventoryPage.getCartCount();
    expect(count).toBe(2);
  });

  test('should remove item from cart and update badge', async () => {
    await inventoryPage.addItemToCart('Sauce Labs Backpack');
    await inventoryPage.removeItemFromCart('Sauce Labs Backpack');
    const count = await inventoryPage.getCartCount();
    expect(count).toBe(0);
  });

  test('should sort products by name Z→A', async () => {
    await inventoryPage.sortBy('za');
    const names = await inventoryPage.getItemNames();
    const sorted = [...names].sort((a, b) => b.localeCompare(a));
    expect(names).toEqual(sorted);
  });

  test('should sort products by price low→high', async () => {
    await inventoryPage.sortBy('lohi');
    const prices = await inventoryPage.getItemPrices();
    for (let i = 1; i < prices.length; i++) {
      expect(prices[i]).toBeGreaterThanOrEqual(prices[i - 1]);
    }
  });

  test('should sort products by price high→low', async () => {
    await inventoryPage.sortBy('hilo');
    const prices = await inventoryPage.getItemPrices();
    for (let i = 1; i < prices.length; i++) {
      expect(prices[i]).toBeLessThanOrEqual(prices[i - 1]);
    }
  });
});

test.describe('Cart Page', () => {
  test('should show added items in cart', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(AUTH.username, AUTH.password);

    const inventoryPage = new InventoryPage(page);
    await inventoryPage.addItemToCart('Sauce Labs Backpack');
    await inventoryPage.cartIcon.click();

    const cartPage = new CartPage(page);
    await expect(page).toHaveURL(/cart/);
    const itemCount = await cartPage.getCartItemCount();
    expect(itemCount).toBe(1);

    const names = await cartPage.getCartItemNames();
    expect(names[0]).toContain('Sauce Labs Backpack');
  });

  test('should remove item directly from cart page', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(AUTH.username, AUTH.password);

    const inventoryPage = new InventoryPage(page);
    await inventoryPage.addItemToCart('Sauce Labs Backpack');
    await inventoryPage.cartIcon.click();

    const cartPage = new CartPage(page);
    await cartPage.removeItem('Sauce Labs Backpack');
    const itemCount = await cartPage.getCartItemCount();
    expect(itemCount).toBe(0);
  });
});
