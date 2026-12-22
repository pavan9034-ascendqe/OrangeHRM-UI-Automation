import { TOAST, VALIDATION } from '../../src/constants/messages';
import { JOB_TITLE, JOB_TITLE_UPDATED_DESCRIPTION } from '../../src/data/admin';
import { expect, test } from '../../src/fixtures';
import { JOB_MENU } from '../../src/pages/admin/JobTitlesPage';

test.describe('Admin', () => {
  test('ORG-UI-002 Job Titles: required, length and duplicate validation, add, edit and delete @regression', async ({
    api,
    testData,
    jobTitles,
  }) => {
    // Self-contained: removes a leftover "AQE Automation Analyst" before the test and again after it.
    await testData.cleanup(() => api.deleteJobTitle(JOB_TITLE.title));
    const f = jobTitles.form;
    const row = () => jobTitles.row(JOB_TITLE.title);

    await test.step('1. Click "Admin" in the left menu, open "Job" in the top bar and click "Job Titles"', async () => {
      await jobTitles.menu.open('Admin');
      expect(await jobTitles.topBar.openMenu('Job')).toEqual(JOB_MENU);
      await jobTitles.openFromAdmin();
    });

    await test.step('2. Click "Add", then click "Save" with the form empty', async () => {
      await jobTitles.click('Add');
      await jobTitles.expectAddForm();
      await f.save();
      await f.expectError(jobTitles.titleField, VALIDATION.required);
    });

    await test.step('3. Enter a 101-character job title and a 401-character description', async () => {
      await f.fill(jobTitles.titleField, 'A'.repeat(101));
      await f.fill(jobTitles.descriptionField, 'D'.repeat(401));
      await f.expectError(jobTitles.titleField, VALIDATION.max100);
      await f.expectError(jobTitles.descriptionField, VALIDATION.max400);
    });

    await test.step('4. Enter valid values and click "Save"', async () => {
      await f.fillAll({
        [jobTitles.titleField]: JOB_TITLE.title,
        [jobTitles.descriptionField]: JOB_TITLE.description,
        [jobTitles.noteField]: JOB_TITLE.note,
      });
      await jobTitles.saveAndReturn(TOAST.saved);
      await expect(row()).toHaveCount(1);
      await expect(row()).toContainText(JOB_TITLE.description);
    });

    await test.step('5. Click "Add", enter the job title again, then click "Cancel"', async () => {
      await jobTitles.click('Add');
      await jobTitles.expectHeading('Add Job Title');
      await f.fill(jobTitles.titleField, JOB_TITLE.title);
      await f.expectError(jobTitles.titleField, VALIDATION.alreadyExists);
      await jobTitles.click('Cancel');
      await jobTitles.expectList();
      await expect(row()).toHaveCount(1);
    });

    await test.step('6. Click the pencil icon of the "AQE Automation Analyst" row, change the description and click "Save"', async () => {
      await jobTitles.table.clickEdit(row());
      await jobTitles.expectHeading('Edit Job Title');
      await jobTitles.waitForFormLoaded();
      await expect(f.input(jobTitles.titleField)).toHaveValue(JOB_TITLE.title);
      await expect(f.input(jobTitles.descriptionField)).toHaveValue(JOB_TITLE.description);
      await expect(f.input(jobTitles.noteField)).toHaveValue(JOB_TITLE.note);
      await f.fill(jobTitles.descriptionField, JOB_TITLE_UPDATED_DESCRIPTION);
      await jobTitles.saveAndReturn(TOAST.updated);
      await expect(row()).toContainText(JOB_TITLE_UPDATED_DESCRIPTION);
    });

    await test.step('7. Click the trash icon of the "AQE Automation Analyst" row and click "Yes, Delete"', async () => {
      await jobTitles.deleteRow(JOB_TITLE.title);
    });
  });
});
