import { expect, type Locator } from '@playwright/test';
import { TOAST } from '../../constants/messages';
import { ROUTES } from '../../constants/routes';
import { BasePage } from '../../core/BasePage';

export const JOB_MENU = ['Job Titles', 'Pay Grades', 'Employment Status', 'Job Categories', 'Work Shifts'];

/** Admin > Job > Job Titles: list plus the Add / Edit Job Title form. */
export class JobTitlesPage extends BasePage {
  readonly titleField = 'Job Title';
  readonly descriptionField = 'Job Description';
  readonly noteField = 'Note';

  row(title: string): Locator {
    return this.table.rows.filter({ has: this.page.locator('.oxd-table-cell').nth(1).getByText(title, { exact: true }) });
  }

  async openFromAdmin(): Promise<void> {
    await this.topBar.open('Job', 'Job Titles');
    await this.expectList();
  }

  async expectList(): Promise<void> {
    await expect(this.page).toHaveURL(ROUTES.jobTitles);
    await this.expectHeading('Job Titles');
    await expect(this.button('Add')).toBeVisible();
    await expect(this.table.countLabel).toBeVisible();
  }

  async expectAddForm(): Promise<void> {
    await this.expectHeading('Add Job Title');
    await this.expectFieldLabels([this.titleField, this.descriptionField, 'Job Specification', this.noteField]);
    await expect(this.form.input(this.descriptionField)).toHaveAttribute('placeholder', 'Type description here');
    await expect(this.form.input(this.noteField)).toHaveAttribute('placeholder', 'Add note');
    await expect(this.button('Cancel')).toBeVisible();
    await expect(this.button('Save')).toBeVisible();
  }

  async saveAndReturn(toast: string): Promise<void> {
    await this.form.save();
    await this.toast.expect(toast);
    await this.expectList();
  }

  async deleteRow(title: string): Promise<void> {
    await this.table.clickDelete(this.row(title));
    await this.dialog.expectDeleteConfirmation();
    await this.dialog.confirm();
    await this.toast.expect(TOAST.deleted);
    await expect(this.row(title)).toHaveCount(0);
  }
}
