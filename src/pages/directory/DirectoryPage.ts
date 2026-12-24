import { expect, type Locator } from '@playwright/test';
import { NO_RECORDS, recordsFound } from '../../constants/messages';
import { ROUTES } from '../../constants/routes';
import { BasePage } from '../../core/BasePage';
import { exact } from '../../utils/text';

/** Directory search page with card-based results. */
export class DirectoryPage extends BasePage {
  readonly resultsLabel = this.page.locator('.orangehrm-horizontal-padding.orangehrm-vertical-padding').first();
  readonly cards = this.page.locator('.orangehrm-directory-card');

  cardFor(employeeName: string, jobTitle: string): Locator {
    return this.cards.filter({
      has: this.page.getByText(exact(employeeName)),
    }).filter({
      hasText: exact(jobTitle),
    });
  }

  async openFromMenu(): Promise<void> {
    await this.menu.open('Directory');
    await this.expectLoaded();
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(ROUTES.directory);
    await this.expectHeading('Directory');
    await expect(this.filters.searchButton).toBeVisible();
  }

  async searchByJobTitle(jobTitle: string): Promise<void> {
    await this.filters.form.select('Job Title', jobTitle);
    await this.filters.search();
  }

  async selectFirstLocation(): Promise<string> {
    const [firstLocation] = await this.filters.form.selectOptions('Location');
    await this.filters.form.select('Location', firstLocation);
    return firstLocation;
  }

  async expectSingleRecord(employeeName: string, jobTitle: string): Promise<void> {
    await expect(this.resultsLabel).toContainText(recordsFound(1));
    await expect(this.cards).toHaveCount(1);
    await expect(this.cardFor(employeeName, jobTitle)).toHaveCount(1);
    await expect(this.cardFor(employeeName, jobTitle)).toContainText(employeeName);
    await expect(this.cardFor(employeeName, jobTitle)).toContainText(jobTitle);
  }

  async expectNoRecords(): Promise<void> {
    await expect(this.page.getByText(NO_RECORDS, { exact: true })).toBeVisible();
    await expect(this.cards).toHaveCount(0);
  }
}
