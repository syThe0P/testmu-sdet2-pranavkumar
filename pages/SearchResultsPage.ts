import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * SearchResultsPage — wraps the OpenCart search results view.
 */
export class SearchResultsPage extends BasePage {
  readonly resultsContainer: Locator;
  readonly productThumbs: Locator;
  readonly noResultsMessage: Locator;
  readonly searchHeading: Locator;
  readonly sortSelect: Locator;
  readonly limitSelect: Locator;
  readonly listViewButton: Locator;
  readonly gridViewButton: Locator;

  constructor(page: Page) {
    super(page);
    this.resultsContainer  = page.locator('#content');
    this.productThumbs     = page.locator('.product-thumb');
    this.noResultsMessage  = page.locator('p:has-text("There is no product")');
    this.searchHeading     = page.locator('h1');
    this.sortSelect        = page.locator('#input-sort');
    this.limitSelect       = page.locator('#input-limit');
    this.listViewButton    = page.locator('#list-view');
    this.gridViewButton    = page.locator('#grid-view');
  }

  async getResultCount(): Promise<number> {
    return this.productThumbs.count();
  }

  async hasNoResults(): Promise<boolean> {
    return this.isElementPresent(this.noResultsMessage);
  }

  async getProductNames(): Promise<string[]> {
    const names = await this.productThumbs.locator('.caption h4 a').allTextContents();
    return names.map(n => n.trim());
  }

  async sortBy(value: string): Promise<void> {
    await this.selectOption(this.sortSelect, value);
    await this.waitForPageLoad();
  }
}
