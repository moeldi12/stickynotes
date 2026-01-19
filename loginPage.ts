import { Locator, Page } from "@playwright/test";

const DASHBOARD_URL =
  "https://schichtplanung.dev.private.flaschen.io/shift-dashboard";

export type LoginOptions = {
  email: string;
  password: string;
  standort: string;
};

export class LoginPage {
  readonly page: Page;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly forgotPasswordLink: Locator;
  readonly continueButton: Locator;
  readonly standortSelect: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput = page.locator(
      "//*[@type = 'email' and @name = 'loginfmt']",
    );
    this.passwordInput = page.locator(
      "//*[@name = 'passwd' and @type = 'password']",
    );
    this.forgotPasswordLink = page.locator("#idA_PWD_ForgotPassword");
    this.continueButton = page.locator("#idSIButton9");
    this.standortSelect = page.getByRole("combobox", { name: "Standort" });
  }

  async gotoDashboard(): Promise<void> {
    await this.page.goto(DASHBOARD_URL);
  }

  async login({ email, password, standort }: LoginOptions): Promise<void> {
    await this.gotoDashboard();
    await this.emailInput.fill(email);
    await this.clickWeiter();
    await this.passwordInput.fill(password);
    await this.forgotPasswordLink.waitFor({ state: "visible" });
    await this.continueButton.click();
    await this.continueButton.click();
    await this.selectStandort(standort);
  }

  private async clickWeiter(): Promise<void> {
    await this.continueButton.click();
  }

  private async selectStandort(name: string): Promise<void> {
    await this.standortSelect.click();
    await this.page.getByRole("option", { name }).click();
  }
}
