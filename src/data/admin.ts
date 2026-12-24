import type { JobTitle, LocationData, NewEmployee, SkillData } from './types';
import { runStamp } from '../utils/text';

/** ORG-UI-002 */
export const JOB_TITLE: JobTitle = {
  title: 'AQE Automation Analyst',
  description: 'Builds UI test automation.',
  note: 'Created by AscendQE test case ORG-UI-002',
};
/** Short on purpose: the Job Titles list shows it in full (long texts get a "Show More" link). */
export const JOB_TITLE_UPDATED_DESCRIPTION = 'Builds UI and API test automation.';

/** ORG-UI-003 */
export const LOCATION: LocationData = {
  name: 'AQE Bengaluru Delivery Center',
  city: 'Bengaluru',
  state: 'Karnataka',
  zip: '560103',
  country: 'India',
  phone: '+91 80 4567 8901',
  fax: '+91 80 4567 8902',
  address: 'Outer Ring Road, Bellandur',
  notes: 'Offshore QA delivery center',
};
export const LOCATION_UPDATED_PHONE = '+91 80 4567 9999';
/** A location name that this test never creates: the filter must find nothing. */
export const LOCATION_NOT_EXISTING = 'AQE Mumbai';

/** ORG-UI-009 */
export const SKILL: SkillData = {
  name: 'AQE Playwright Automation',
  description: 'End-to-end UI and API testing with Playwright and TypeScript',
};

export function buildSkill(overrides: Partial<SkillData> = {}): SkillData {
  return {
    ...SKILL,
    ...overrides,
  };
}

export function uniqueSkillName(baseName: string): string {
  return `${baseName} ${runStamp()}`;
}

/** ORG-UI-010 */
export const DIRECTORY_JOB_TITLE = 'AQE Directory Analyst';
export const DIRECTORY_EMPLOYEE: NewEmployee = {
  firstName: 'Kavya',
  lastName: 'Rao',
  employeeId: 'AQE1010',
};

export function uniqueEmployeeId(baseId: string): string {
  const stamp = runStamp().replace(/\D/g, '').slice(-4);
  const prefix = baseId.slice(0, Math.max(1, 10 - stamp.length));
  return `${prefix}${stamp}`.slice(0, 10);
}

export function buildDirectoryEmployee(overrides: Partial<NewEmployee> = {}): NewEmployee {
  const employeeId = uniqueEmployeeId(overrides.employeeId ?? DIRECTORY_EMPLOYEE.employeeId);
  return {
    ...DIRECTORY_EMPLOYEE,
    employeeId,
    ...overrides,
    employeeId: overrides.employeeId ? uniqueEmployeeId(overrides.employeeId) : employeeId,
  };
}
