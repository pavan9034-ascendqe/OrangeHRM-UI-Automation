import { expect, type Locator } from '@playwright/test';
import { TOAST } from '../../constants/messages';
import { ROUTES } from '../../constants/routes';
import { BasePage } from '../../core/BasePage';

/** PIM > Employee List. Columns: Id, First (& Middle) Name, Last Name, Job Title, Employment Status, Sub Unit, Supervisor. */
export class EmployeeListPage extends BasePage {
  async goto(): Promise<void> {
    await this.page.goto(ROUTES.employeeList);
    await this.expectLoaded();
  }

  /** Opens the list the way a user does: PIM menu, then "Employee List" in the top bar. */
  async openFromMenu(): Promise<void> {
    await this.menu.open('PIM');
    await this.topBar.open('Employee List');
    await this.expectLoaded();
  }

  async expectLoaded(): Promise<void> {
    await this.expectHeading('Employee Information');
    await this.filters.expand();
  }

  async searchById(employeeId: string): Promise<void> {
    await this.filters.expand();
    await this.filters.form.fill('Employee Id', employeeId);
    await this.filters.search();
  }

  async searchByName(typed: string, pick: string): Promise<void> {
    await this.filters.expand();
    await this.filters.form.autocomplete('Employee Name', typed, pick);
    await this.filters.search();
  }

  rowById(employeeId: string): Locator {
    return this.table.rows.filter({ has: this.page.locator('.oxd-table-cell').nth(1).filter({ hasText: employeeId }) });
  }

  /** Search the Employee Id, delete its row and confirm, then check it is gone. */
  async deleteById(employeeId: string): Promise<void> {
    await this.filters.reset();
    await this.searchById(employeeId);
    await this.table.expectRecordCount(1);
    await this.table.clickDelete(this.table.rows.first());
    await this.dialog.expectDeleteConfirmation();
    await this.dialog.confirm();
    await this.toast.expect(TOAST.deleted);
    await this.filters.reset();
    await this.searchById(employeeId);
    await this.table.expectNoRecords();
  }

  async expectEmployeeIdFilterEmpty(): Promise<void> {
    await expect(this.filters.form.input('Employee Id')).toHaveValue('');
  }
}
