import type { NewEmployee, PersonalDetails } from './types';

/** ORG-UI-001: the employee created, updated and deleted. */
export const AARAV: NewEmployee = { firstName: 'Aarav', middleName: 'Kumar', lastName: 'Kulkarni', employeeId: 'AQE1001' };

export const AARAV_TOO_LONG_ID = 'AQE10012345'; // 11 characters

export const AARAV_PERSONAL: PersonalDetails = {
  driversLicense: 'KA0120230045678',
  maritalStatus: 'Single',
  dateOfBirth: '1995-15-08',
  gender: 'Male',
};

/** ORG-UI-004: the employee who gets the leave entitlement. */
export const MEERA: NewEmployee = { firstName: 'Meera', lastName: 'Iyer', employeeId: 'AQE1004' };
export const MEERA_FULL_NAME = 'Meera Iyer';

/** ORG-UI-005: hiring manager and interviewer (each test has its own employee, so tests never share data). */
export const NEHA: NewEmployee = { firstName: 'Neha', lastName: 'Joshi', employeeId: 'AQE1005' };
export const NEHA_FULL_NAME = 'Neha Joshi';
