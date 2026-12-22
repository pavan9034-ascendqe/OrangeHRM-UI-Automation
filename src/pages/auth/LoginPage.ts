import { expect, type Page } from '@playwright/test';
import { ROUTES } from '../../constants/routes';

export class LoginPage {
  constructor(readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.goto(ROUTES.login);
    await expect(this.page.getByRole('heading', { name: 'Login' })).toBeVisible();
  }

  async login(username: string, password: string): Promise<void> {
    await this.page.getByPlaceholder('Username').fill(username);
    await this.page.getByPlaceholder('Password').fill(password);
    await this.page.getByRole('button', { name: 'Login' }).click();
    await expect(this.page).toHaveURL(/\/dashboard\/index/);
    await expect(this.page.locator('.oxd-topbar-header-breadcrumb')).toContainText('Dashboard');
  }
}
