import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export interface RegistrationData {
  firstName: string;
  lastName: string;
  email: string;
  telephone: string;
  password: string;
  confirmPassword: string;
  newsletter?: boolean;
}

/**
 * RegisterPage — OpenCart account registration form.
 */
export class RegisterPage extends BasePage {
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly emailInput: Locator;
  readonly telephoneInput: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly newsletterYes: Locator;
  readonly newsletterNo: Locator;
  readonly privacyCheckbox: Locator;
  readonly submitButton: Locator;
  readonly errorAlerts: Locator;
  readonly successMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.firstNameInput       = page.locator('input[name="firstname"]');
    this.lastNameInput        = page.locator('input[name="lastname"]');
    this.emailInput           = page.locator('input[name="email"]');
    this.telephoneInput       = page.locator('input[name="telephone"]');
    this.passwordInput        = page.locator('input[name="password"]');
    this.confirmPasswordInput = page.locator('input[name="confirm"]');
    this.newsletterYes        = page.locator('input[name="newsletter"][value="1"]');
    this.newsletterNo         = page.locator('input[name="newsletter"][value="0"]');
    this.privacyCheckbox      = page.locator('input[name="agree"]');
    this.submitButton         = page.locator('input[value="Continue"]');
    this.errorAlerts          = page.locator('.text-danger');
    this.successMessage       = page.locator('h1:has-text("Your Account Has Been Created")');
  }

  async goto(): Promise<void> {
    await this.navigate('/index.php?route=account/register');
  }

  async fillForm(data: RegistrationData): Promise<void> {
    await this.fillInput(this.firstNameInput, data.firstName);
    await this.fillInput(this.lastNameInput, data.lastName);
    await this.fillInput(this.emailInput, data.email);
    await this.fillInput(this.telephoneInput, data.telephone);
    await this.fillInput(this.passwordInput, data.password);
    await this.fillInput(this.confirmPasswordInput, data.confirmPassword);
    if (data.newsletter) {
      await this.newsletterYes.check();
    } else {
      await this.newsletterNo.check();
    }
  }

  async agreeToPrivacy(): Promise<void> {
    await this.privacyCheckbox.check();
  }

  async submit(): Promise<void> {
    await Promise.all([
      this.page.waitForLoadState('domcontentloaded'),
      this.submitButton.click(),
    ]);
  }

  async getValidationErrors(): Promise<string[]> {
    const errors = await this.errorAlerts.allTextContents();
    return errors.map(e => e.trim()).filter(Boolean);
  }

  async isRegistrationSuccessful(): Promise<boolean> {
    return this.isElementPresent(this.successMessage);
  }
}
