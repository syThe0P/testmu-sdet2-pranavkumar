import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * HomePage — OpenCart demo home page.
 * All selectors use data-testid where available, falling back to
 * semantic/stable attributes. No raw XPath in tests.
 */
export class HomePage extends BasePage {
  // Navigation
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly cartButton: Locator;
  readonly myAccountMenu: Locator;
  readonly loginLink: Locator;
  readonly registerLink: Locator;

  // Content
  readonly featuredProducts: Locator;
  readonly navbarBrand: Locator;
  readonly topMenu: Locator;

  constructor(page: Page) {
    super(page);
    this.searchInput    = page.locator('input[name="search"]');
    this.searchButton   = page.locator('button[type="submit"]:near(input[name="search"])');
    this.cartButton     = page.locator('#cart > button');
    this.myAccountMenu  = page.locator('a:has-text("My Account"), .dropdown:has-text("My Account")').first();
    this.loginLink      = page.locator('a:has-text("Login")').first();
    this.registerLink   = page.locator('a:has-text("Register")').first();
    this.featuredProducts = page.locator('.product-thumb');
    this.navbarBrand    = page.locator('#logo a');
    this.topMenu        = page.locator('#menu');
  }

  async goto(): Promise<void> {
    await this.navigate('/');
  }

  async searchFor(term: string): Promise<void> {
    await this.fillInput(this.searchInput, term);
    await Promise.all([
      this.page.waitForLoadState('domcontentloaded'),
      this.searchButton.click(),
    ]);
  }

  async openLoginPage(): Promise<void> {
    await this.myAccountMenu.click();
    await this.waitForVisible(this.loginLink);
    await this.loginLink.click();
    await this.waitForPageLoad();
  }

  async openRegisterPage(): Promise<void> {
    await this.myAccountMenu.click();
    await this.waitForVisible(this.registerLink);
    await this.registerLink.click();
    await this.waitForPageLoad();
  }

  async getFeaturedProductCount(): Promise<number> {
    return this.featuredProducts.count();
  }

  async isLoaded(): Promise<boolean> {
    await this.waitForVisible(this.navbarBrand);
    return true;
  }
}
