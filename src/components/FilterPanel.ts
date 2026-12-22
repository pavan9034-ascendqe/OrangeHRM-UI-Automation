import { expect, type Locator, type Page } from '@playwright/test';
import { OxdForm } from './OxdForm';

/**
 * The collapsible search panel at the top of list pages ("Employee Information", "Locations", ...).
 * Its Search and Reset buttons sit at the bottom right; when the panel is collapsed they are hidden
 * and the arrow button at the top right of the panel title expands it again.
 */
export class FilterPanel {
  readonly root: Locator;
  readonly form: OxdForm;
  readonly searchButton: Locator;
  readonly resetButton: Locator;

  constructor(private readonly page: Page) {
    this.root = page.locator('.oxd-table-filter');
    this.form = new OxdForm(page, this.root);
    this.searchButton = this.root.getByRole('button', { name: 'Search', exact: true });
    this.resetButton = this.root.getByRole('button', { name: 'Reset', exact: true });
  }

  get toggle(): Locator {
    return this.root.locator('.oxd-table-filter-header button');
  }

  async expand(): Promise<void> {
    await expect(this.root.locator('.oxd-table-filter-header')).toBeVisible();
    if (!(await this.searchButton.isVisible())) await this.toggle.click();
    await expect(this.searchButton).toBeVisible();
  }

  async search(): Promise<void> {
    await this.expand();
    await this.searchButton.click();
    await this.waitForResults();
  }

  async reset(): Promise<void> {
    await this.expand();
    await this.resetButton.click();
    await this.waitForResults();
  }

  async waitForResults(): Promise<void> {
    await this.page.locator('.oxd-table-loader, .oxd-loading-spinner').first().waitFor({ state: 'hidden' });
  }
}
