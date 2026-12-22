import { expect, type Locator, type Page } from '@playwright/test';
import { NO_RECORDS, recordsFound } from '../constants/messages';

/** An oxd list table: record count, rows (`.oxd-table-card`) and row action icons. */
export class DataTable {
  readonly rows: Locator;

  constructor(
    private readonly page: Page,
    readonly root: Locator = page.locator('.oxd-layout-context'),
  ) {
    this.rows = root.locator('.oxd-table-card');
  }

  row(text: string): Locator {
    return this.rows.filter({ hasText: text });
  }

  cells(row: Locator): Locator {
    return row.locator('.oxd-table-cell');
  }

  /** The "(N) Records Found" line of this list. */
  get countLabel(): Locator {
    return this.root.locator('span').filter({ hasText: /^\s*(\(\d+\) Records? Found|No Records Found)\s*$/ }).first();
  }

  async recordCount(): Promise<number> {
    await expect(this.countLabel).toBeVisible();
    const m = (await this.countLabel.innerText()).match(/\((\d+)\)/);
    return m ? Number(m[1]) : 0;
  }

  async expectRecordCount(n: number): Promise<void> {
    await expect(this.countLabel).toHaveText(n === 0 ? NO_RECORDS : recordsFound(n));
  }

  /** Cell texts in column order, from the first column after the check-box (if any). */
  async expectRowCells(row: Locator, expected: (string | RegExp | null)[], firstColumn = 1): Promise<void> {
    const cells = this.cells(row);
    for (const [i, value] of expected.entries()) {
      if (value !== null) await expect(cells.nth(firstColumn + i)).toHaveText(value);
    }
  }

  async expectNoRecords(): Promise<void> {
    await expect(this.countLabel).toHaveText(NO_RECORDS);
    await expect(this.rows).toHaveCount(0);
  }

  async clickDelete(row: Locator): Promise<void> {
    await row.locator('button:has(i.bi-trash)').click();
  }

  async clickEdit(row: Locator): Promise<void> {
    await row.locator('button:has(i.bi-pencil-fill)').click();
  }

  async openRowMenu(row: Locator): Promise<Locator> {
    await row.locator('button:has(i.bi-three-dots-vertical)').click();
    const menu = this.page.locator('.oxd-dropdown-menu');
    await expect(menu).toBeVisible();
    return menu;
  }
}
