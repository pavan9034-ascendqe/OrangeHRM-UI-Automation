import { test as base, expect } from '@playwright/test';
import { ROUTES } from '../constants/routes';
import { JobTitlesPage } from '../pages/admin/JobTitlesPage';
import { LocationsPage } from '../pages/admin/LocationsPage';
import { SkillsPage } from '../pages/admin/SkillsPage';
import { AssignLeavePage, EntitlementsPage, LeaveListPage, LeaveTypesPage } from '../pages/leave/LeavePages';
import { AddEmployeePage } from '../pages/pim/AddEmployeePage';
import { EmployeeListPage } from '../pages/pim/EmployeeListPage';
import { EmployeeProfilePage } from '../pages/pim/EmployeeProfilePage';
import { DirectoryPage } from '../pages/directory/DirectoryPage';
import { CandidatesPage, VacanciesPage } from '../pages/recruitment/RecruitmentPages';
import { OrangeHrmApi } from '../services/OrangeHrmApi';

type CleanupTask = () => Promise<unknown>;

interface Fixtures {
  api: OrangeHrmApi;
  /**
   * Registers clean-up for this test's fixed data. Each task runs once BEFORE the test
   * (removes leftovers of an earlier failed run) and again AFTER it (whatever the result).
   */
  testData: { cleanup: (...tasks: CleanupTask[]) => Promise<void> };
  employeeList: EmployeeListPage;
  addEmployee: AddEmployeePage;
  profile: EmployeeProfilePage;
  directory: DirectoryPage;
  jobTitles: JobTitlesPage;
  locations: LocationsPage;
  skills: SkillsPage;
  leaveTypes: LeaveTypesPage;
  entitlements: EntitlementsPage;
  assignLeave: AssignLeavePage;
  leaveList: LeaveListPage;
  vacancies: VacanciesPage;
  candidates: CandidatesPage;
}

export const test = base.extend<Fixtures>({
  page: async ({ page }, use) => {
    await page.goto(ROUTES.dashboard);
    await expect(page.locator('.oxd-topbar-header-breadcrumb')).toContainText('Dashboard');
    await use(page);
  },
  api: async ({ page }, use) => use(new OrangeHrmApi(page.request)),
  testData: async ({ api: _api }, use) => {
    const tasks: CleanupTask[] = [];
    await use({
      cleanup: async (...t) => {
        tasks.push(...t);
        for (const task of t) await task();
      },
    });
    for (const task of tasks.reverse()) await task().catch((e) => console.warn('clean-up failed:', e));
  },
  employeeList: async ({ page }, use) => use(new EmployeeListPage(page)),
  addEmployee: async ({ page }, use) => use(new AddEmployeePage(page)),
  profile: async ({ page }, use) => use(new EmployeeProfilePage(page)),
  directory: async ({ page }, use) => use(new DirectoryPage(page)),
  jobTitles: async ({ page }, use) => use(new JobTitlesPage(page)),
  locations: async ({ page }, use) => use(new LocationsPage(page)),
  skills: async ({ page }, use) => use(new SkillsPage(page)),
  leaveTypes: async ({ page }, use) => use(new LeaveTypesPage(page)),
  entitlements: async ({ page }, use) => use(new EntitlementsPage(page)),
  assignLeave: async ({ page }, use) => use(new AssignLeavePage(page)),
  leaveList: async ({ page }, use) => use(new LeaveListPage(page)),
  vacancies: async ({ page }, use) => use(new VacanciesPage(page)),
  candidates: async ({ page }, use) => use(new CandidatesPage(page)),
});

export { expect };
