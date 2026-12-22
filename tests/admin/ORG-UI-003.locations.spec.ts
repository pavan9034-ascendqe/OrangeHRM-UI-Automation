import { TOAST, VALIDATION } from '../../src/constants/messages';
import { LOCATION, LOCATION_NOT_EXISTING, LOCATION_UPDATED_PHONE } from '../../src/data/admin';
import { expect, test } from '../../src/fixtures';
import { LOCATION_FORM_FIELDS, ORGANIZATION_MENU } from '../../src/pages/admin/LocationsPage';

test.describe('Admin', () => {
  test('ORG-UI-003 Locations: validation, duplicate check, add, filter, edit and delete @regression', async ({
    api,
    testData,
    locations,
  }) => {
    // Self-contained: removes a leftover "AQE Bengaluru Delivery Center" before the test and again after it.
    await testData.cleanup(() => api.deleteLocation(LOCATION.name));
    const f = locations.form;
    const t = locations.table;
    const row = () => locations.row(LOCATION.name);

    await test.step('1. Click "Admin" in the left menu, open "Organization" in the top bar and click "Locations"', async () => {
      await locations.menu.open('Admin');
      expect(await locations.topBar.openMenu('Organization')).toEqual(ORGANIZATION_MENU);
      await locations.topBar.open('Organization', 'Locations');
      await locations.expectList();
    });

    await test.step('2. Click "Add", then click "Save" with the form empty', async () => {
      await locations.click('Add');
      await locations.expectHeading('Add Location');
      await locations.expectFieldLabels(LOCATION_FORM_FIELDS);
      await f.save();
      await f.expectError('Name', VALIDATION.required);
      await f.expectError('Country', VALIDATION.required);
    });

    await test.step('3. Enter an invalid phone number', async () => {
      await f.fill('Phone', '98ab');
      await f.expectError('Phone', VALIDATION.phone);
    });

    await test.step('4. Enter valid location details and click "Save"', async () => {
      await locations.fillLocation(LOCATION);
      await f.expectNoError('Phone');
      await f.save();
      await locations.toast.expect(TOAST.saved);
      await locations.expectList();
      await t.expectRowCells(row(), [LOCATION.name, LOCATION.city, LOCATION.country, LOCATION.phone, '0']);
    });

    await test.step('5. Click "Add", enter the location name again, then click "Cancel"', async () => {
      await locations.click('Add');
      await locations.expectHeading('Add Location');
      await f.fill('Name', LOCATION.name);
      await f.expectError('Name', VALIDATION.alreadyExists);
      await locations.click('Cancel');
      await locations.expectList();
      await expect(row()).toHaveCount(1);
    });

    await test.step('6. Filter by name, city and country and click "Search"', async () => {
      await locations.filter({ name: 'AQE Bengaluru', city: LOCATION.city, country: LOCATION.country });
      await t.expectRecordCount(1);
      await expect(row()).toHaveCount(1);
    });

    await test.step('7. Change the name filter to a name that does not exist and click "Search"', async () => {
      await locations.filter({ name: LOCATION_NOT_EXISTING });
      await locations.toast.expect(TOAST.noRecords);
      await t.expectNoRecords();
    });

    await test.step('8. Click "Reset", click the pencil icon of the "AQE Bengaluru Delivery Center" row, change the phone number and click "Save"', async () => {
      await locations.filters.reset();
      await t.clickEdit(row());
      await locations.expectHeading('Edit Location');
      await locations.waitForFormLoaded();
      await expect(f.input('Name')).toHaveValue(LOCATION.name);
      await expect(f.selectedText('Country')).toHaveText(LOCATION.country);
      await expect(f.input('Phone')).toHaveValue(LOCATION.phone);
      await f.fill('Phone', LOCATION_UPDATED_PHONE);
      await f.save();
      await locations.toast.expect(TOAST.updated);
      await locations.expectList();
      await t.expectRowCells(row(), [LOCATION.name, null, null, LOCATION_UPDATED_PHONE]);
    });

    await test.step('9. Click the trash icon of the "AQE Bengaluru Delivery Center" row and click "Yes, Delete"', async () => {
      await t.clickDelete(row());
      await locations.dialog.expectDeleteConfirmation();
      await locations.dialog.confirm();
      await locations.toast.expect(TOAST.deleted);
      await expect(row()).toHaveCount(0);
    });
  });
});
