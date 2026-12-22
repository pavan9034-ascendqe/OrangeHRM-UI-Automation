import { TOAST, VALIDATION } from '../../src/constants/messages';
import { ROUTES } from '../../src/constants/routes';
import { NEHA, NEHA_FULL_NAME } from '../../src/data/employees';
import {
  CANDIDATE,
  CANDIDATE_INVALID,
  INTERVIEW,
  INVALID_POSITIONS,
  RECRUITMENT_JOB_TITLE,
  SHORTLIST_NOTE,
  VACANCY,
} from '../../src/data/recruitment';
import { expect, test } from '../../src/fixtures';
import { exact, todayDemoFormat } from '../../src/utils/text';

test.describe('Recruitment', () => {
  test('ORG-UI-005 Own job title and hiring manager: create a vacancy and move a candidate from application to Hired @smoke @regression', async ({
    page,
    api,
    testData,
    jobTitles,
    addEmployee,
    employeeList,
    vacancies,
    candidates,
  }) => {
    // Self-contained: removes leftovers before the test and again after it.
    // Registered so that the after-test clean-up runs candidate -> hired employee -> vacancy -> Neha -> job title.
    await testData.cleanup(() => api.deleteJobTitle(RECRUITMENT_JOB_TITLE));
    await testData.cleanup(() => api.deleteEmployeeById(NEHA.employeeId));
    await testData.cleanup(() => api.deleteVacancy(VACANCY.name));
    await testData.cleanup(() => api.deleteHiredEmployee(CANDIDATE.firstName, CANDIDATE.lastName));
    await testData.cleanup(() => api.deleteCandidateByEmail(CANDIDATE.email));
    const vf = vacancies.form;
    const cf = candidates.form;
    const candidateName = `${CANDIDATE.firstName} ${CANDIDATE.lastName}`;
    const card = page.locator('.orangehrm-card-container').first();

    await test.step('1. Click "Admin" in the left menu, open "Job" in the top bar and click "Job Titles", then click "Add", enter the job title and click "Save"', async () => {
      await jobTitles.menu.open('Admin');
      await jobTitles.openFromAdmin();
      await jobTitles.click('Add');
      await jobTitles.expectHeading('Add Job Title');
      await jobTitles.form.fill(jobTitles.titleField, RECRUITMENT_JOB_TITLE);
      await jobTitles.saveAndReturn(TOAST.saved);
      await expect(jobTitles.row(RECRUITMENT_JOB_TITLE)).toHaveCount(1);
    });

    await test.step('2. Click "PIM" in the left menu and "Add Employee" in the top bar, enter the name and Employee Id and click "Save"', async () => {
      await addEmployee.openFromMenu();
      await addEmployee.add(NEHA);
    });

    await test.step('3. Click "Recruitment" in the left menu, open "Vacancies" in the top bar, click "Add" and click "Save" with the form empty', async () => {
      await vacancies.menu.open('Recruitment');
      await vacancies.openAdd();
      await vacancies.expectFieldLabels(['Vacancy Name', 'Job Title', 'Description', 'Hiring Manager', 'Number of Positions']);
      await expect(vacancies.switchInput('Active')).toBeChecked();
      await expect(vacancies.switchInput('Publish in RSS Feed and Web Page')).toBeChecked();
      await vf.save();
      for (const field of ['Vacancy Name', 'Job Title', 'Hiring Manager']) await vf.expectError(field, VALIDATION.required);
    });

    await test.step('4. Fill the vacancy with a non-numeric number of positions', async () => {
      await vacancies.fillVacancy(VACANCY, INVALID_POSITIONS);
      await vf.expectError('Number of Positions', VALIDATION.numeric);
    });

    await test.step('5. Change the number of positions and click "Save"', async () => {
      await vf.fill('Number of Positions', VACANCY.positions);
      // No toast here: OrangeHRM 5.9.1 reloads to Edit Vacancy right after the save.
      const saved = page.waitForResponse(
        (r) => r.request().method() === 'POST' && /\/api\/v2\/recruitment\/vacancies$/.test(r.url()),
      );
      await vf.save();
      expect((await saved).ok(), 'POST /recruitment/vacancies').toBeTruthy();
      await expect(page).toHaveURL(ROUTES.vacancyEdit, { timeout: 30_000 });
      await vacancies.expectHeading('Edit Vacancy');
      await vacancies.waitForFormLoaded();
      await expect(vf.input('Vacancy Name')).toHaveValue(VACANCY.name);
      await expect(vf.selectedText('Job Title')).toHaveText(VACANCY.jobTitle);
      await expect(vf.input('Hiring Manager')).toHaveValue(exact(VACANCY.hiringManager));
      await expect(vf.input('Number of Positions')).toHaveValue(VACANCY.positions);
      await vacancies.expectHeading('Attachments');
    });

    await test.step('6. Open "Candidates" in the top bar, click "Add" and enter the candidate with an invalid email and contact number', async () => {
      await candidates.openAdd();
      await candidates.expectFieldLabels(['Vacancy', 'Email', 'Contact Number', 'Keywords', 'Date of Application', 'Notes']);
      await expect(cf.input('Date of Application')).toHaveValue(todayDemoFormat());
      await expect(page.getByText('Consent to keep data')).toBeVisible();
      await candidates.fillCandidate({ ...CANDIDATE, ...CANDIDATE_INVALID }, VACANCY.name);
      await cf.expectError('Email', VALIDATION.email);
      await cf.expectError('Contact Number', VALIDATION.phone);
    });

    await test.step('7. Correct the email and contact number, fill the remaining fields, tick "Consent to keep data" and click "Save"', async () => {
      await cf.fill('Email', CANDIDATE.email);
      await cf.fill('Contact Number', CANDIDATE.contactNumber);
      await cf.fill('Keywords', CANDIDATE.keywords);
      await cf.fill('Notes', CANDIDATE.notes);
      await candidates.tickConsent();
      await cf.save();
      await candidates.toast.expect(TOAST.saved);
      await candidates.expectStatus('Application Initiated', ['Reject', 'Shortlist']);
      await candidates.waitForFormLoaded();
      await expect(card).toContainText(candidateName);
      await expect(card).toContainText(VACANCY.name);
      await expect(card).toContainText(NEHA_FULL_NAME); // string match ignores the double space of an empty middle name
    });

    await test.step('8. Click "Shortlist", enter a note and click "Save"', async () => {
      await candidates.moveTo('Shortlist', SHORTLIST_NOTE);
      await candidates.expectStatus('Shortlisted', ['Reject', 'Schedule Interview']);
    });

    await test.step('9. Click "Schedule Interview", fill in the interview and click "Save"', async () => {
      await candidates.click('Schedule Interview');
      await candidates.expectHeading('Schedule Interview');
      await candidates.waitForFormLoaded();
      await candidates.expectFieldLabels(['Interview Title', 'Interviewer', 'Date', 'Time', 'Notes']);
      await cf.fill('Interview Title', INTERVIEW.title);
      await cf.autocomplete('Interviewer', NEHA.firstName, INTERVIEW.interviewer);
      await cf.date('Date', INTERVIEW.date);
      await cf.fill('Notes', INTERVIEW.notes);
      await cf.save();
      await candidates.toast.expect(TOAST.updated);
      await candidates.expectStatus('Interview Scheduled', ['Reject', 'Mark Interview Failed', 'Mark Interview Passed']);
    });

    await test.step('10. Click "Mark Interview Passed" and click "Save", then click "Offer Job" and click "Save", then click "Hire" and click "Save"', async () => {
      await candidates.moveTo('Mark Interview Passed');
      await candidates.expectStatus('Interview Passed', ['Reject', 'Schedule Interview', 'Offer Job']);
      await candidates.moveTo('Offer Job');
      await candidates.expectStatus('Job Offered', ['Reject', 'Offer Declined', 'Hire']);
      await candidates.moveTo('Hire');
      await candidates.expectStatus('Hired', []);
    });

    await test.step('11. Open "Candidates" in the top bar, filter by the vacancy and the status and click "Search"', async () => {
      await candidates.openList();
      await candidates.filters.form.select('Vacancy', VACANCY.name);
      await candidates.filters.form.select('Status', 'Hired');
      await candidates.filters.search();
      await candidates.table.expectRecordCount(1);
      await candidates.table.expectRowCells(candidates.table.rows.first(), [
        VACANCY.name,
        candidateName,
        NEHA_FULL_NAME,
        todayDemoFormat(),
        'Hired',
      ]);
    });

    await test.step('12. Clean-up: delete the candidate Rohan Deshmukh, the vacancy "AQE Senior SDET - Bengaluru", the employees Rohan Deshmukh and AQE1005, and the job title "AQE Recruitment Lead", confirming each with "Yes, Delete"', async () => {
      const candidateRow = candidates.table.rows.filter({ hasText: candidateName }).filter({ hasText: VACANCY.name });
      await candidates.table.clickDelete(candidateRow.first());
      await candidates.dialog.expectDeleteConfirmation();
      await candidates.dialog.confirm();
      await candidates.toast.expect(TOAST.deleted);

      await vacancies.deleteFromList(VACANCY.name);

      // Hiring the candidate created the employee "Rohan Deshmukh" (without an Employee Id).
      await employeeList.openFromMenu();
      await employeeList.searchByName('Rohan Desh', candidateName);
      await employeeList.table.expectRecordCount(1);
      await employeeList.table.clickDelete(employeeList.table.rows.first());
      await employeeList.dialog.confirm();
      await employeeList.toast.expect(TOAST.deleted);
      await employeeList.deleteById(NEHA.employeeId);

      await jobTitles.menu.open('Admin');
      await jobTitles.openFromAdmin();
      await jobTitles.deleteRow(RECRUITMENT_JOB_TITLE);
    });
  });
});
