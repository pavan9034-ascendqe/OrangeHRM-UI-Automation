import { expect, type Locator } from '@playwright/test';
import { TOAST } from '../../constants/messages';
import { ROUTES } from '../../constants/routes';
import { BasePage } from '../../core/BasePage';
import type { NewEmployee } from '../../data/types';

/** PIM > Add Employee. */
export class AddEmployeePage extends BasePage {
  readonly firstName = this.page.locator('input[name="firstName"]');
  readonly middleName = this.page.locator('input[name="middleName"]');
  readonly lastName = this.page.locator('input[name="lastName"]');

  get employeeId(): Locator {
    return this.form.input('Employee Id');
  }

  /** Validation message under one of the three name inputs. */
  nameError(input: Locator): Locator {
    return this.page.locator('.oxd-input-group', { has: input }).last().locator('.oxd-input-field-error-message');
  }

  async openFromMenu(): Promise<void> {
    await this.menu.open('PIM');
    await this.topBar.open('Add Employee');
    await this.expectLoaded();
  }

  async expectLoaded(): Promise<void> {
    await this.expectHeading('Add Employee');
    await expect(this.firstName).toBeVisible();
    await expect(this.middleName).toBeVisible();
    await expect(this.lastName).toBeVisible();
    await expect(this.employeeId).not.toHaveValue('');
    await expect(this.page.getByText('Create Login Details')).toBeVisible();
    await expect(this.button('Cancel')).toBeVisible();
    await expect(this.button('Save')).toBeVisible();
  }

  async fillName(e: Pick<NewEmployee, 'firstName' | 'middleName' | 'lastName'>): Promise<void> {
    await this.firstName.fill(e.firstName);
    if (e.middleName) await this.middleName.fill(e.middleName);
    await this.lastName.fill(e.lastName);
  }

  async setEmployeeId(id: string): Promise<void> {
    await this.form.fill('Employee Id', id);
  }

  async save(): Promise<void> {
    await this.click('Save');
  }

  /** Adds the employee and waits for the Personal Details page. */
  async add(e: NewEmployee): Promise<void> {
    await this.fillName(e);
    await this.setEmployeeId(e.employeeId);
    await this.form.expectNoError('Employee Id');
    await this.save();
    await this.toast.expect(TOAST.saved);
    await expect(this.page).toHaveURL(ROUTES.personalDetails, { timeout: 30_000 });
    await expect(this.page.locator('.orangehrm-edit-employee-name h6')).toHaveText(`${e.firstName} ${e.lastName}`);
  }
}
