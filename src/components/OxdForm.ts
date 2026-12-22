import { expect, type Locator, type Page } from '@playwright/test';
import { exact } from '../utils/text';

/**
 * Field helpers for OrangeHRM's "oxd" Vue components, found by their visible label.
 * Every field is an `.oxd-input-group` holding a <label> and an input, select, autocomplete,
 * date or textarea, with its validation message in `.oxd-input-field-error-message`.
 */
export class OxdForm {
  constructor(
    private readonly page: Page,
    private readonly root: Locator = page.locator('body'),
  ) {}

  /** The same helpers, limited to one form, card or dialog. */
  within(root: Locator): OxdForm {
    return new OxdForm(this.page, root);
  }

  group(label: string): Locator {
    return this.root
      .locator('.oxd-input-group')
      .filter({ has: this.page.locator('label', { hasText: exact(label) }) })
      .last();
  }

  input(label: string): Locator {
    return this.group(label).locator('input, textarea').first();
  }

  error(label: string): Locator {
    return this.group(label).locator('.oxd-input-field-error-message');
  }

  async fill(label: string, value: string): Promise<void> {
    const input = this.input(label);
    await input.click();
    await input.press('ControlOrMeta+a');
    await input.fill(value);
  }

  async fillAll(values: Record<string, string>): Promise<void> {
    for (const [label, value] of Object.entries(values)) await this.fill(label, value);
  }

  /** Date fields: type yyyy-dd-mm, then close the calendar pop-up. */
  /**
   * Types a date (yyyy-dd-mm) and checks the field holds exactly that value. Retries because some pages
   * (e.g. Leave List) fill in their default dates a moment after loading, which can merge with the typed text.
   */
  async date(label: string, value: string): Promise<void> {
    const input = this.input(label);
    await expect(async () => {
      await input.fill(value);
      await this.closePopups();
      await expect(input).toHaveValue(value, { timeout: 2_000 });
    }).toPass({ timeout: 20_000 });
  }

  /** oxd-select: open the list and pick the option with exactly this text. */
  async select(label: string, option: string): Promise<void> {
    await this.group(label).locator('.oxd-select-text').click();
    const opt = this.page.locator('.oxd-select-dropdown .oxd-select-option').filter({ hasText: exact(option) });
    await opt.first().click();
    await expect(this.page.locator('.oxd-select-dropdown')).toHaveCount(0);
  }

  /** The options of an oxd-select (opens and closes the list). */
  async selectOptions(label: string): Promise<string[]> {
    await this.group(label).locator('.oxd-select-text').click();
    const opts = this.page.locator('.oxd-select-dropdown .oxd-select-option');
    await expect(opts.first()).toBeVisible();
    const texts = (await opts.allInnerTexts()).map((t) => t.trim()).filter((t) => t !== '-- Select --'); // placeholder is not a real option
    await this.page.keyboard.press('Escape');
    await this.closePopups();
    return texts;
  }

  selectedText(label: string): Locator {
    return this.group(label).locator('.oxd-select-text-input');
  }

  /** oxd-autocomplete: type like a user, wait for the suggestion and pick it. */
  async autocomplete(label: string, typed: string, pick: string): Promise<void> {
    const input = this.input(label);
    await input.click();
    await input.press('ControlOrMeta+a');
    await input.press('Backspace');
    await input.pressSequentially(typed, { delay: 80 });
    const option = this.page.locator('.oxd-autocomplete-option').filter({ hasText: exact(pick) }).first();
    await expect(option).toBeVisible({ timeout: 20_000 });
    await option.click();
    await expect(input).toHaveValue(exact(pick));
  }

  /** Clicks a neutral spot so calendar and suggestion pop-ups close (blur). */
  async closePopups(): Promise<void> {
    await this.page.locator('.oxd-topbar-header-breadcrumb').click();
  }

  submit(name = 'Save'): Locator {
    return this.root.getByRole('button', { name, exact: true }).first();
  }

  async save(name = 'Save'): Promise<void> {
    await this.submit(name).click();
  }

  async expectError(label: string, message: string): Promise<void> {
    await expect(this.error(label)).toHaveText(message);
  }

  async expectNoError(label: string): Promise<void> {
    await expect(this.error(label)).toHaveCount(0);
  }
}
