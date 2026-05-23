import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * LoginPage — SauceDemo login page.
 * Selectors are stable data-test attributes provided by the app.
 */
export class LoginPage extends BasePage {
  readonly usernameInput:   Locator;
  readonly passwordInput:   Locator;
  readonly loginButton:     Locator;
  readonly errorMessage:    Locator;
  readonly errorCloseBtn:   Locator;

  constructor(page: Page) {
    super(page);
    this.usernameInput = page.locator('[data-test="username"]');
    this.passwordInput = page.locator('[data-test="password"]');
    this.loginButton   = page.locator('[data-test="login-button"]');
    this.errorMessage  = page.locator('[data-test="error"]');
    this.errorCloseBtn = page.locator('.error-button');
  }

  async goto(): Promise<void> {
    await this.navigate('/');
  }

  async login(username: string, password: string): Promise<void> {
    await this.fillInput(this.usernameInput, username);
    await this.fillInput(this.passwordInput, password);
    await this.loginButton.click();
    await this.waitForPageLoad();
  }

  async getErrorMessage(): Promise<string> {
    await this.waitForVisible(this.errorMessage);
    return (await this.errorMessage.textContent()) ?? '';
  }

  async dismissError(): Promise<void> {
    await this.errorCloseBtn.click();
  }
}
