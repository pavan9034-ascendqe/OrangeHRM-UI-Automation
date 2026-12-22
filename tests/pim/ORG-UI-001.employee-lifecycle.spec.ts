import { TOAST, VALIDATION } from '../../src/constants/messages';
import { ROUTES } from '../../src/constants/routes';
import { AARAV, AARAV_PERSONAL, AARAV_TOO_LONG_ID } from '../../src/data/employees';
import { expect, test } from '../../src/fixtures';

test.describe('PIM', () => {
  test('ORG-UI-001 Add an employee with validation, update personal details, search and delete @smoke @regression', async ({
    page,
    api,
    testData,
    employeeList,
    addEmployee,
    profile,
  }) => {
    // Self-contained: removes a leftover AQE1001 before the test and again after it, whatever the result.
    await testData.cleanup(() => api.deleteEmployeeById(AARAV.employeeId));
    const { firstName, middleName = '', lastName, employeeId } = AARAV;
    const expectAaravRow = async () => {
      await employeeList.table.expectRecordCount(1);
      await employeeList.table.expectRowCells(employeeList.table.rows.first(), [employeeId, `${firstName} ${middleName}`, lastName]);
    };

    await test.step('1. Click "PIM" in the left menu and "Add Employee" in the top bar, then click "Save" with the form empty', async () => {
      await addEmployee.openFromMenu();
      await addEmployee.save();
      await expect(addEmployee.nameError(addEmployee.firstName)).toHaveText(VALIDATION.required);
      await expect(addEmployee.nameError(addEmployee.lastName)).toHaveText(VALIDATION.required);
      await expect(page).toHaveURL(/\/pim\/addEmployee/);
    });

    await test.step('2. Enter the name and an 11-character Employee Id', async () => {
      await addEmployee.fillName(AARAV);
      await addEmployee.setEmployeeId(AARAV_TOO_LONG_ID);
      await expect(addEmployee.nameError(addEmployee.firstName)).toHaveCount(0);
      await expect(addEmployee.nameError(addEmployee.lastName)).toHaveCount(0);
      await addEmployee.form.expectError('Employee Id', VALIDATION.max10);
    });

    await test.step('3. Replace the Employee Id with a valid value and click "Save"', async () => {
      await addEmployee.setEmployeeId(employeeId);
      await addEmployee.form.expectNoError('Employee Id');
      await addEmployee.save();
      await addEmployee.toast.expect(TOAST.saved);
      await expect(page).toHaveURL(ROUTES.personalDetails, { timeout: 30_000 });
      await profile.expectPersonalHeader(firstName, middleName, lastName, employeeId);
    });

    await test.step('4. Fill in the personal details and click the "Save" button of the Personal Details section', async () => {
      await profile.fillPersonalDetails(AARAV_PERSONAL);
    });

    await test.step('5. Refresh the page', async () => {
      await page.reload();
      await profile.expectPersonalHeader(firstName, middleName, lastName, employeeId);
      await profile.expectPersonalDetails(AARAV_PERSONAL);
    });

    await test.step('6. Click "Add Employee" in the top bar, enter the name and Employee Id again, then click "Cancel"', async () => {
      await addEmployee.topBar.open('Add Employee');
      await addEmployee.expectLoaded();
      await addEmployee.fillName(AARAV);
      await addEmployee.setEmployeeId(employeeId);
      await addEmployee.form.expectError('Employee Id', VALIDATION.employeeIdExists);
      await addEmployee.click('Cancel');
      await employeeList.expectLoaded();
    });

    await test.step('7. In the Employee List, enter the Employee Id and click "Search"', async () => {
      await employeeList.searchById(employeeId);
      await expectAaravRow();
    });

    await test.step('8. Click "Reset", select the employee name and click "Search"', async () => {
      await employeeList.filters.reset();
      await employeeList.expectEmployeeIdFilterEmpty();
      await employeeList.searchByName('Aarav Kul', `${firstName} ${middleName} ${lastName}`);
      await expectAaravRow();
    });

    await test.step('9. Click the trash icon of the AQE1001 row and click "Yes, Delete"', async () => {
      await employeeList.table.clickDelete(employeeList.table.row(employeeId));
      await employeeList.dialog.expectDeleteConfirmation();
      await employeeList.dialog.confirm();
      await employeeList.toast.expect(TOAST.deleted);
      await employeeList.filters.reset();
      await employeeList.searchById(employeeId);
      await employeeList.table.expectNoRecords();
    });
  });
});
