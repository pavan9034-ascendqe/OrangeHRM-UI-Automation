import { expect, type Locator } from '@playwright/test';
import { TOAST } from '../../constants/messages';
import { ROUTES } from '../../constants/routes';
import { BasePage } from '../../core/BasePage';
import type { Candidate, Vacancy } from '../../data/types';
import { escapeRegExp } from '../../utils/text';

/** Recruitment > Vacancies and the Add / Edit Vacancy form. */
export class VacanciesPage extends BasePage {
  async openAdd(): Promise<void> {
    await this.topBar.open('Vacancies');
    await this.expectHeading('Vacancies');
    await this.click('Add');
    await this.expectHeading('Add Vacancy');
  }

  switchInput(label: string): Locator {
    // The label <p> is a sibling of .oxd-switch-wrapper; both sit in .orangerhrm-switch-wrapper (OrangeHRM's spelling).
    return this.page.locator('.orangerhrm-switch-wrapper').filter({ hasText: label }).locator('input[type="checkbox"]');
  }

  async fillVacancy(v: Vacancy, positions = v.positions): Promise<void> {
    await this.form.fill('Vacancy Name', v.name);
    await this.form.select('Job Title', v.jobTitle);
    await this.form.fill('Description', v.description);
    await this.form.autocomplete('Hiring Manager', v.hiringManager.split(' ')[0], v.hiringManager);
    await this.form.fill('Number of Positions', positions);
  }

  async deleteFromList(name: string): Promise<void> {
    await this.topBar.open('Vacancies');
    await this.expectHeading('Vacancies');
    const row = this.table.rows.filter({ hasText: name });
    await this.table.clickDelete(row);
    await this.dialog.expectDeleteConfirmation();
    await this.dialog.confirm();
    await this.toast.expect(TOAST.deleted);
    await expect(row).toHaveCount(0);
  }
}

/** Recruitment > Candidates: list, Add Candidate form and the candidate's status workflow. */
export class CandidatesPage extends BasePage {
  readonly firstName = this.page.locator('input[name="firstName"]');
  readonly lastName = this.page.locator('input[name="lastName"]');
  readonly status = this.page.locator('.orangehrm-recruitment-status');

  nameError(input: Locator): Locator {
    return this.page.locator('.oxd-input-group', { has: input }).last().locator('.oxd-input-field-error-message');
  }

  async openList(): Promise<void> {
    await this.topBar.open('Candidates');
    await this.expectHeading('Candidates');
    await this.filters.expand();
  }

  async openAdd(): Promise<void> {
    await this.openList();
    await this.click('Add');
    await this.expectHeading('Add Candidate');
    await this.waitForFormLoaded();
  }

  async fillCandidate(c: Candidate, vacancy: string): Promise<void> {
    await this.firstName.fill(c.firstName);
    await this.lastName.fill(c.lastName);
    await this.form.select('Vacancy', vacancy);
    await this.form.fill('Email', c.email);
    await this.form.fill('Contact Number', c.contactNumber);
  }

  async tickConsent(): Promise<void> {
    // "Consent to keep data" is the field's label; the checkbox is in the same .oxd-input-group.
    const group = this.page.locator('.oxd-input-group').filter({ hasText: /Consent/ });
    await group.locator('.oxd-checkbox-input').click();
    await expect(group.locator('input[type="checkbox"]')).toBeChecked();
  }

  async expectStatus(status: string, buttons: string[]): Promise<void> {
    await expect(this.page).toHaveURL(ROUTES.candidateProfile);
    await expect(this.status).toHaveText(`Status: ${status}`);
    const actions = this.page.locator('.orangehrm-recruitment-actions button');
    if (buttons.length === 0) await expect(actions).toHaveCount(0);
    else await expect(actions).toHaveText(buttons);
  }

  /** Clicks an action (Shortlist, Offer Job, Hire, ...), optionally types a note, and saves. */
  async moveTo(action: string, notes?: string): Promise<void> {
    await this.click(action);
    // The page title can be longer than the button, e.g. "Shortlist" -> "Shortlist Candidate".
    await expect(
      this.page.locator('.orangehrm-main-title').filter({ hasText: new RegExp(`^\\s*${escapeRegExp(action)}`) }).first(),
    ).toBeVisible();
    await this.waitForFormLoaded();
    if (notes) await this.form.fill('Notes', notes);
    await this.form.save();
    await this.toast.expect(TOAST.updated);
  }
}
