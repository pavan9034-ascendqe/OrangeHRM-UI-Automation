import { expect, type Locator } from '@playwright/test';
import { TOAST } from '../../constants/messages';
import { BasePage } from '../../core/BasePage';
import type { PersonalDetails } from '../../data/types';
import { exact } from '../../utils/text';

export const PROFILE_TABS = [
  'Personal Details',
  'Contact Details',
  'Emergency Contacts',
  'Dependents',
  'Immigration',
  'Job',
  'Salary',
  'Report-to',
  'Qualifications',
  'Memberships',
];

/** An employee's profile: the tab menu and Personal Details. */
export class EmployeeProfilePage extends BasePage {
  readonly employeeName = this.page.locator('.orangehrm-edit-employee-name h6');
  readonly firstName = this.page.locator('input[name="firstName"]');
  readonly middleName = this.page.locator('input[name="middleName"]');
  readonly lastName = this.page.locator('input[name="lastName"]');

  tab(name: string): Locator {
    return this.page.locator('.orangehrm-tabs a').filter({ hasText: exact(name) });
  }

  /** The first form on a profile tab (Personal Details or Job Details), with its own Save button. */
  get mainForm() {
    return this.form.within(this.page.locator('form').first());
  }

  async expectTabs(): Promise<void> {
    for (const t of PROFILE_TABS) await expect(this.tab(t)).toBeVisible();
  }

  async expectPersonalHeader(first: string, middle: string, last: string, employeeId: string): Promise<void> {
    await expect(this.employeeName).toHaveText(`${first} ${last}`);
    await this.waitForFormLoaded();
    await expect(this.firstName).toHaveValue(first);
    await expect(this.middleName).toHaveValue(middle);
    await expect(this.lastName).toHaveValue(last);
    await expect(this.form.input('Employee Id')).toHaveValue(employeeId);
  }

  genderRadio(gender: 'Male' | 'Female'): Locator {
    return this.page.locator('.oxd-radio-wrapper').filter({ hasText: exact(gender) }).locator('input[type="radio"]');
  }

  async fillPersonalDetails(d: PersonalDetails): Promise<void> {
    await this.waitForFormLoaded();
    const f = this.mainForm;
    await f.fill("Driver's License Number", d.driversLicense);
    await f.select('Marital Status', d.maritalStatus);
    await f.date('Date of Birth', d.dateOfBirth);
    await this.page.locator('.oxd-radio-wrapper').filter({ hasText: exact(d.gender) }).locator('label').click();
    await expect(this.genderRadio(d.gender)).toBeChecked();
    await f.save();
    await this.toast.expect(TOAST.updated);
  }

  async expectPersonalDetails(d: PersonalDetails): Promise<void> {
    await this.waitForFormLoaded();
    const f = this.mainForm;
    await expect(f.input("Driver's License Number")).toHaveValue(d.driversLicense);
    await expect(f.selectedText('Marital Status')).toHaveText(d.maritalStatus);
    await expect(f.input('Date of Birth')).toHaveValue(d.dateOfBirth);
    await expect(this.genderRadio(d.gender)).toBeChecked();
  }

  async openTab(name: string): Promise<void> {
    await this.tab(name).click();
    await this.waitForFormLoaded();
  }

  async assignJobTitle(jobTitle: string): Promise<void> {
    await this.openTab('Job');
    await this.mainForm.select('Job Title', jobTitle);
    await this.mainForm.save();
    await this.toast.expect(TOAST.updated);
  }

}
