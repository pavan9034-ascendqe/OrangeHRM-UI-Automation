import { expect, type Locator, type Page } from '@playwright/test';
import { DataTable } from '../components/DataTable';
import { ConfirmDialog, Toast } from '../components/Feedback';
import { FilterPanel } from '../components/FilterPanel';
import { SideMenu, TopBar } from '../components/Navigation';
import { OxdForm } from '../components/OxdForm';
import { escapeRegExp, exact } from '../utils/text';

/** Shared parts of every logged-in page. Page objects add their own fields and flows. */
export abstract class BasePage {
  readonly menu: SideMenu;
  readonly topBar: TopBar;
  readonly toast: Toast;
  readonly dialog: ConfirmDialog;
  readonly form: OxdForm;
  readonly filters: FilterPanel;
  readonly table: DataTable;

  constructor(readonly page: Page) {
    this.menu = new SideMenu(page);
    this.topBar = new TopBar(page);
    this.toast = new Toast(page);
    this.dialog = new ConfirmDialog(page);
    this.form = new OxdForm(page);
    this.filters = new FilterPanel(page);
    this.table = new DataTable(page);
  }

  /** Card / page titles such as "Add Employee" or "Job Titles". */
  heading(text: string): Locator {
    // Some titles are <p class="orangehrm-main-title"> (e.g. "Add Leave Entitlement"), not real h5/h6 tags.
    return this.page.locator('h5, h6, .orangehrm-main-title').filter({ hasText: exact(text) }).first();
  }

  async expectHeading(text: string): Promise<void> {
    await expect(this.heading(text)).toBeVisible();
  }

  button(name: string): Locator {
    // Some oxd buttons start with an icon-font glyph (private-use char), e.g. "\uF4FE Add".
    return this.page.getByRole('button', { name: new RegExp(`^[\\uE000-\\uF8FF\\s]*${escapeRegExp(name)}\\s*$`) });
  }

  async click(name: string): Promise<void> {
    await this.button(name).first().click();
  }

  /** Waits until the form spinner of a loading page is gone (so loaded values do not overwrite typed ones). */
  async waitForFormLoaded(): Promise<void> {
    await this.page.locator('.oxd-form-loader').first().waitFor({ state: 'hidden' });
  }

  async expectFieldLabels(labels: string[]): Promise<void> {
    for (const label of labels) await expect(this.form.group(label)).toBeVisible();
  }
}
