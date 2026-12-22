import { TOAST, VALIDATION } from '../../src/constants/messages';
import { MEERA, MEERA_FULL_NAME } from '../../src/data/employees';
import { LEAVE, LEAVE_TYPE_PREFIX } from '../../src/data/leave';
import { expect, test } from '../../src/fixtures';
import { CONFIGURE_MENU, ENTITLEMENTS_MENU } from '../../src/pages/leave/LeavePages';
import { runStamp } from '../../src/utils/text';

test.describe('Leave', () => {
  test('ORG-UI-004 Own leave type: add entitlement, assign leave, find it in the Leave List and cancel it @regression', async ({
    api,
    testData,
    addEmployee,
    employeeList,
    leaveTypes,
    entitlements,
    assignLeave,
    leaveList,
  }) => {
    // A deleted leave type name can never be used again in OrangeHRM, so every run creates a new one.
    const leaveType = `${LEAVE_TYPE_PREFIX} ${runStamp()}`;
    test.info().annotations.push({ type: 'leave type', description: leaveType });
    // Self-contained: removes leftovers before the test and again after it (employee first, then the leave type).
    await testData.cleanup(() => api.deleteLeaveTypesStartingWith(`${LEAVE_TYPE_PREFIX} `));
    await testData.cleanup(() => api.deleteEmployeeById(MEERA.employeeId));
    const ef = entitlements.form;
    const af = assignLeave.form;
    const lf = leaveList.filters.form;
    const leaveRow = () => leaveList.table.rows.first();

    await test.step('1. Click "PIM" in the left menu and "Add Employee" in the top bar, enter the name and Employee Id and click "Save"', async () => {
      await addEmployee.openFromMenu();
      await addEmployee.add(MEERA);
    });

    await test.step('2. Click "Leave" in the left menu, open "Configure" in the top bar and click "Leave Types", then click "Add", enter the name and click "Save"', async () => {
      await leaveTypes.menu.open('Leave');
      expect(await leaveTypes.openFromLeave()).toEqual(CONFIGURE_MENU);
      await leaveTypes.add(leaveType);
    });

    await test.step('3. Open "Entitlements" in the top bar, click "Add Entitlements" and click "Save" with the form empty', async () => {
      expect(await entitlements.openAdd()).toEqual(ENTITLEMENTS_MENU);
      await expect(entitlements.page.getByText('Individual Employee')).toBeVisible();
      await expect(entitlements.page.getByText('Multiple Employees')).toBeVisible();
      await entitlements.expectFieldLabels(['Employee Name', 'Leave Type', 'Leave Period', 'Entitlement']);
      await ef.save();
      for (const field of ['Employee Name', 'Leave Type', 'Entitlement']) await ef.expectError(field, VALIDATION.required);
    });

    await test.step('4. Fill the form with an entitlement that has 3 decimal places', async () => {
      await ef.autocomplete('Employee Name', MEERA.firstName, MEERA_FULL_NAME);
      await ef.select('Leave Type', leaveType);
      await ef.select('Leave Period', LEAVE.period);
      await ef.fill('Entitlement', LEAVE.invalidEntitlementDecimals);
      await ef.expectError('Entitlement', VALIDATION.twoDecimals);
    });

    await test.step('5. Change the entitlement to a valid value, click "Save" and click "Confirm"', async () => {
      await ef.fill('Entitlement', LEAVE.entitlement);
      await ef.expectNoError('Entitlement');
      await ef.save();
      await expect(entitlements.updatingDialog).toContainText('Updating Entitlement');
      await expect(entitlements.updatingDialog).toContainText('Existing Entitlement value 0.00 will be updated to 10.00');
      await entitlements.dialog.confirm('Confirm');
      await entitlements.toast.expect(TOAST.saved);
      await entitlements.expectEmployeeEntitlements('10.00');
      await entitlements.table.expectRecordCount(1);
      await entitlements.table.expectRowCells(entitlements.table.rows.first(), [
        leaveType,
        'Added',
        LEAVE.periodFrom,
        LEAVE.periodTo,
        /^10(\.00)?$/,
      ]);
    });

    await test.step('6. Open "Assign Leave" in the top bar, select the employee and leave type, and enter a To Date before the From Date', async () => {
      await assignLeave.open();
      await af.autocomplete('Employee Name', MEERA.firstName, MEERA_FULL_NAME);
      await af.select('Leave Type', leaveType);
      await af.date('From Date', LEAVE.fromDate);
      await af.date('To Date', LEAVE.toDateBeforeFrom);
      await af.expectError('To Date', VALIDATION.toAfterFrom);
    });

    await test.step('7. Correct the To Date, enter a comment and click "Assign"', async () => {
      await af.date('To Date', LEAVE.toDate);
      await af.expectNoError('To Date');
      expect(await af.selectOptions('Partial Days')).toEqual(LEAVE.partialDayOptions);
      await af.fill('Comments', LEAVE.comment);
      await af.save('Assign');
      await assignLeave.toast.expect(TOAST.saved);
    });

    await test.step('8. Open "Leave List" in the top bar, set the filters and click "Search"', async () => {
      await leaveList.open();
      await expect(leaveList.statusChips()).toHaveText(['Pending Approval']);
      await lf.date('From Date', LEAVE.periodFrom);
      await lf.date('To Date', LEAVE.periodTo);
      await leaveList.addStatus('Scheduled');
      await lf.autocomplete('Employee Name', MEERA.firstName, MEERA_FULL_NAME);
      await leaveList.filters.search();
      await leaveList.table.expectRecordCount(1);
      await leaveList.table.expectRowCells(leaveRow(), [
        `${LEAVE.fromDate} to ${LEAVE.toDate}`,
        MEERA_FULL_NAME,
        leaveType,
        '7.00',
        '3.00',
        'Scheduled (3.00)',
        LEAVE.comment,
      ]);
    });

    await test.step('9. Click the three-dots button of the Meera Iyer row, click "Cancel Leave", then add the status to the filter and click "Search"', async () => {
      const menu = await leaveList.table.openRowMenu(leaveRow());
      for (const item of ['Add Comment', 'View Leave Details', 'View PIM Info', 'Cancel Leave']) {
        await expect(menu.getByText(item, { exact: true })).toBeVisible();
      }
      await menu.getByText('Cancel Leave', { exact: true }).click();
      await leaveList.toast.expect(TOAST.updated);
      await leaveList.table.expectNoRecords();
      await leaveList.addStatus('Cancelled');
      await leaveList.filters.search();
      await leaveList.table.expectRecordCount(1);
      await leaveList.table.expectRowCells(leaveRow(), [null, MEERA_FULL_NAME, leaveType, '10.00', '3.00', 'Cancelled (3.00)']);
    });

    await test.step('10. Clean-up: click "PIM" in the left menu, search Employee Id AQE1004 in the Employee List, click the trash icon of the AQE1004 row and click "Yes, Delete". Then click "Leave" in the left menu, open "Configure" in the top bar, click "Leave Types", click the trash icon of the leave type created in step 2 and click "Yes, Delete"', async () => {
      await employeeList.openFromMenu();
      await employeeList.deleteById(MEERA.employeeId);
      await leaveTypes.menu.open('Leave');
      await leaveTypes.openFromLeave();
      await leaveTypes.deleteRow(leaveType);
    });
  });
});
