import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * InventoryPage — the product listing page after login on SauceDemo.
 */
export class InventoryPage extends BasePage {
  readonly pageTitle:       Locator;
  readonly inventoryList:   Locator;
  readonly inventoryItems:  Locator;
  readonly cartBadge:       Locator;
  readonly cartIcon:        Locator;
  readonly sortDropdown:    Locator;
  readonly burgerMenu:      Locator;
  readonly logoutLink:      Locator;

  constructor(page: Page) {
    super(page);
    this.pageTitle      = page.locator('.title');
    this.inventoryList  = page.locator('.inventory_list');
    this.inventoryItems = page.locator('.inventory_item');
    this.cartBadge      = page.locator('.shopping_cart_badge');
    this.cartIcon       = page.locator('.shopping_cart_link');
    this.sortDropdown   = page.locator('[data-test="product_sort_container"]');
    this.burgerMenu     = page.locator('#react-burger-menu-btn');
    this.logoutLink     = page.locator('#logout_sidebar_link');
  }

  async goto(): Promise<void> {
    await this.navigate('/inventory.html');
  }

  async getItemCount(): Promise<number> {
    return this.inventoryItems.count();
  }

  async addItemToCart(itemName: string): Promise<void> {
    const item = this.page.locator('.inventory_item').filter({ hasText: itemName });
    await item.locator('button').click();
  }

  async removeItemFromCart(itemName: string): Promise<void> {
    const item = this.page.locator('.inventory_item').filter({ hasText: itemName });
    await item.locator('button').click();
  }

  async getCartCount(): Promise<number> {
    const badge = this.cartBadge;
    if (!(await this.isElementPresent(badge))) return 0;
    return parseInt((await badge.textContent()) ?? '0', 10);
  }

  async sortBy(value: string): Promise<void> {
    await this.sortDropdown.selectOption(value);
  }

  async getItemNames(): Promise<string[]> {
    return this.inventoryItems.locator('.inventory_item_name').allTextContents();
  }

  async getItemPrices(): Promise<number[]> {
    const priceTexts = await this.inventoryItems
      .locator('.inventory_item_price')
      .allTextContents();
    return priceTexts.map(p => parseFloat(p.replace('$', '')));
  }

  async logout(): Promise<void> {
    await this.burgerMenu.click();
    await this.waitForVisible(this.logoutLink);
    await this.logoutLink.click();
    await this.waitForPageLoad();
  }
}
