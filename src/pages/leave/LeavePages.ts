import { expect, type Locator } from '@playwright/test';
import { ROUTES } from '../../constants/routes';
import { BasePage } from '../../core/BasePage';
import { TOAST } from '../../constants/messages';
import { exact } from '../../utils/text';

export const ENTITLEMENTS_MENU = ['Add Entitlements', 'Employee Entitlements', 'My Entitlements'];
export const CONFIGURE_MENU = ['Leave Period', 'Leave Types', 'Work Week', 'Holidays'];

/** Leave > Configure > Leave Types: list plus the Add Leave Type form (Name, Is Entitlement Situational?). */
export class LeaveTypesPage extends BasePage {
  row(name: string): Locator {
    return this.table.rows.filter({ has: this.page.locator('.oxd-table-cell').nth(1).getByText(name, { exact: true }) });
  }

  async openFromLeave(): Promise<string[]> {
    const items = await this.topBar.openMenu('Configure');
    await this.topBar.open('Configure', 'Leave Types');
    await expect(this.page).toHaveURL(ROUTES.leaveTypes);
    await this.expectHeading('Leave Types');
    return items;
  }

  async add(name: string): Promise<void> {
    await this.click('Add');
    await this.expectHeading('Add Leave Type');
    await this.form.fill('Name', name);
    await this.form.save();
    await this.toast.expect(TOAST.saved);
    await expect(this.page).toHaveURL(ROUTES.leaveTypes);
    await expect(this.row(name)).toHaveCount(1);
  }

  async deleteRow(name: string): Promise<void> {
    await this.table.clickDelete(this.row(name));
    await this.dialog.expectDeleteConfirmation();
    await this.dialog.confirm();
    await this.toast.expect(TOAST.deleted);
    await expect(this.row(name)).toHaveCount(0);
  }
}

/** Leave > Entitlements > Add Entitlements and the Employee Entitlements result page. */
export class EntitlementsPage extends BasePage {
  async openAdd(): Promise<string[]> {
    const items = await this.topBar.openMenu('Entitlements');
    await this.topBar.open('Entitlements', 'Add Entitlements');
    await this.expectHeading('Add Leave Entitlement');
    return items;
  }

  get updatingDialog(): Locator {
    return this.dialog.root;
  }

  async expectEmployeeEntitlements(total: string): Promise<void> {
    await expect(this.page).toHaveURL(ROUTES.entitlements);
    await expect(this.page.getByText(`Total ${total} Day(s)`)).toBeVisible();
  }
}

/** Leave > Assign Leave. */
export class AssignLeavePage extends BasePage {
  async open(): Promise<void> {
    await this.topBar.open('Assign Leave');
    await this.expectHeading('Assign Leave');
    await this.waitForFormLoaded();
  }
}

/** Leave > Leave List. Columns: Date, Employee Name, Leave Type, Leave Balance (Days), Number of Days, Status, Comments, Actions. */
export class LeaveListPage extends BasePage {
  async open(): Promise<void> {
    await this.topBar.open('Leave List');
    await this.expectHeading('Leave List');
    await this.filters.expand();
  }

  statusChips(): Locator {
    return this.filters.form.group('Show Leave with Status').locator('.oxd-chip');
  }

  /** Adds a status to the multi-select "Show Leave with Status". */
  async addStatus(status: string): Promise<void> {
    await this.filters.form.group('Show Leave with Status').locator('.oxd-select-text').click();
    await this.page.locator('.oxd-select-dropdown .oxd-select-option').filter({ hasText: exact(status) }).click();
    await expect(this.statusChips().filter({ hasText: status })).toBeVisible();
    await this.filters.form.closePopups();
  }
}
