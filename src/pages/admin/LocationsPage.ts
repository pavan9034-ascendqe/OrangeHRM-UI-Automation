import { expect, type Locator } from '@playwright/test';
import { ROUTES } from '../../constants/routes';
import { BasePage } from '../../core/BasePage';
import type { LocationData } from '../../data/types';

export const ORGANIZATION_MENU = ['General Information', 'Locations', 'Structure'];
export const LOCATION_FORM_FIELDS = ['Name', 'City', 'State/Province', 'Zip/Postal Code', 'Country', 'Phone', 'Fax', 'Address', 'Notes'];

/**
 * Admin > Organization > Locations: list (filters Name, City, Country) plus Add / Edit Location.
 * Columns: Name, City, Country, Phone, Number of Employees.
 */
export class LocationsPage extends BasePage {
  row(name: string): Locator {
    return this.table.rows.filter({ has: this.page.locator('.oxd-table-cell').nth(1).getByText(name, { exact: true }) });
  }

  async expectList(): Promise<void> {
    await expect(this.page).toHaveURL(ROUTES.locations);
    await this.expectHeading('Locations');
    await this.filters.expand();
    for (const f of ['Name', 'City', 'Country']) await expect(this.filters.form.group(f)).toBeVisible();
    await expect(this.button('Add')).toBeVisible();
  }

  async fillLocation(l: LocationData): Promise<void> {
    await this.form.fillAll({
      Name: l.name,
      City: l.city,
      'State/Province': l.state,
      'Zip/Postal Code': l.zip,
    });
    await this.form.select('Country', l.country);
    await this.form.fillAll({ Phone: l.phone, Fax: l.fax, Address: l.address, Notes: l.notes });
  }

  async filter(values: { name?: string; city?: string; country?: string }): Promise<void> {
    await this.filters.expand();
    const f = this.filters.form;
    if (values.name !== undefined) await f.fill('Name', values.name);
    if (values.city !== undefined) await f.fill('City', values.city);
    if (values.country !== undefined) await f.select('Country', values.country);
    await this.filters.search();
  }
}
