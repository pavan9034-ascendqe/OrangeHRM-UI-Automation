/** Texts shown by the application, verified on OrangeHRM OS 5.9.1. */
export const TOAST = {
  saved: 'Successfully Saved',
  updated: 'Successfully Updated',
  deleted: 'Successfully Deleted',
  noRecords: 'No Records Found',
} as const;

export const VALIDATION = {
  required: 'Required',
  alreadyExists: 'Already exists',
  employeeIdExists: 'Employee Id already exists',
  max10: 'Should not exceed 10 characters',
  max100: 'Should not exceed 100 characters',
  max400: 'Should not exceed 400 characters',
  phone: 'Allows numbers and only + - / ( )',
  twoDecimals: 'Should be a number with upto 2 decimal places',
  toAfterFrom: 'To date should be after from date',
  numeric: 'Should be a numeric value',
  email: 'Expected format: admin@example.com',
} as const;

export const DIALOG = {
  title: 'Are you Sure?',
  deleteRecord: 'The selected record will be permanently deleted. Are you sure you want to continue?',
  yesDelete: 'Yes, Delete',
  noCancel: 'No, Cancel',
} as const;

export const NO_RECORDS = 'No Records Found';

/** "(1) Record Found" / "(5) Records Found" */
export const recordsFound = (n: number) => (n === 1 ? '(1) Record Found' : `(${n}) Records Found`);
