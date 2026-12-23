import { expect, type Locator } from '@playwright/test';
import { TOAST } from '../../constants/messages';
import { ROUTES } from '../../constants/routes';
import { BasePage } from '../../core/BasePage';

export const QUALIFICATIONS_MENU = ['Skills', 'Education', 'Licenses', 'Languages', 'Memberships'];
export const SKILL_FORM_FIELDS = ['Name', 'Description'];

/** Admin > Qualifications > Skills: list plus the Add Skill form. */
export class SkillsPage extends BasePage {
  row(name: string): Locator {
    return this.table.rows.filter({ has: this.page.getByRole('cell', { name, exact: true }) });
  }

  async openFromAdmin(): Promise<void> {
    await this.topBar.open('Qualifications', 'Skills');
    await this.expectList();
  }

  async expectList(): Promise<void> {
    await expect(this.page).toHaveURL(ROUTES.skills);
    await this.expectHeading('Skills');
    await expect(this.button('Add')).toBeVisible();
    await expect(this.table.countLabel).toBeVisible();
  }

  async expectAddForm(): Promise<void> {
    await expect(this.page).toHaveURL(ROUTES.addSkill);
    await this.expectHeading('Add Skill');
    await this.expectFieldLabels(SKILL_FORM_FIELDS);
    await expect(this.form.input('Description')).toHaveAttribute('placeholder', 'Type description here');
    await expect(this.button('Cancel')).toBeVisible();
    await expect(this.button('Save')).toBeVisible();
  }

  async saveAndReturn(toast: string): Promise<void> {
    await this.form.save();
    await this.toast.expect(toast);
    await this.expectList();
  }

  async deleteRow(name: string): Promise<void> {
    await this.table.clickDelete(this.row(name));
    await this.dialog.expectDeleteConfirmation();
    await this.dialog.confirm();
    await this.toast.expect(TOAST.deleted);
    await expect(this.row(name)).toHaveCount(0);
  }
}
