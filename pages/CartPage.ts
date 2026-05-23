import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * CartPage — SauceDemo shopping cart page.
 */
export class CartPage extends BasePage {
  readonly pageTitle:    Locator;
  readonly cartItems:    Locator;
  readonly checkoutBtn:  Locator;
  readonly continueBtn:  Locator;

  constructor(page: Page) {
    super(page);
    this.pageTitle   = page.locator('.title');
    this.cartItems   = page.locator('.cart_item');
    this.checkoutBtn = page.locator('[data-test="checkout"]');
    this.continueBtn = page.locator('[data-test="continue-shopping"]');
  }

  async goto(): Promise<void> {
    await this.navigate('/cart.html');
  }

  async getCartItemCount(): Promise<number> {
    return this.cartItems.count();
  }

  async getCartItemNames(): Promise<string[]> {
    return this.cartItems.locator('.inventory_item_name').allTextContents();
  }

  async removeItem(itemName: string): Promise<void> {
    const item = this.cartItems.filter({ hasText: itemName });
    await item.locator('button').click();
  }

  async proceedToCheckout(): Promise<void> {
    await this.checkoutBtn.click();
    await this.waitForPageLoad();
  }
}
