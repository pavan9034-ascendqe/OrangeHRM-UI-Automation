import { TOAST } from '../../src/constants/messages';
import { buildDirectoryEmployee, DIRECTORY_JOB_TITLE } from '../../src/data/admin';
import { expect, test } from '../../src/fixtures';

test.describe('Directory', () => {
  test('ORG-UI-010 Search an employee in Directory by job title and location @regression', async ({
    api,
    testData,
    jobTitles,
    addEmployee,
    profile,
    directory,
  }) => {
    const employee = buildDirectoryEmployee();
    const employeeName = `${employee.firstName} ${employee.lastName}`;

    await testData.cleanup(() => api.deleteEmployeeById(employee.employeeId));
    await testData.cleanup(() => api.deleteJobTitle(DIRECTORY_JOB_TITLE));

    await test.step('1. Click "Admin" in the left menu, open "Job" in the top bar and click "Job Titles". Click "Add", enter the job title and click "Save".', async () => {
      await jobTitles.menu.open('Admin');
      await jobTitles.openFromAdmin();
      await jobTitles.click('Add');
      await jobTitles.expectAddForm();
      await jobTitles.form.fill(jobTitles.titleField, DIRECTORY_JOB_TITLE);
      await jobTitles.saveAndReturn(TOAST.saved);
      await expect(jobTitles.row(DIRECTORY_JOB_TITLE)).toHaveCount(1);
    });

    await test.step('2. Click "PIM" in the left menu and "Add Employee" in the top bar. Enter the name and Employee Id and click "Save".', async () => {
      await addEmployee.openFromMenu();
      await addEmployee.add(employee);
    });

    await test.step('3. Click the "Job" tab, select the job title and click "Save".', async () => {
      await profile.assignJobTitle(DIRECTORY_JOB_TITLE);
    });

    await test.step('4. Click "Directory" in the left menu, select the job title and click "Search".', async () => {
      await directory.openFromMenu();
      await directory.searchByJobTitle(DIRECTORY_JOB_TITLE);
      await directory.expectSingleRecord(employeeName, DIRECTORY_JOB_TITLE);
    });

    await test.step('5. Also select a location and click "Search".', async () => {
      await directory.selectFirstLocation();
      await directory.filters.search();
      await directory.expectNoRecords();
    });
  });
});
