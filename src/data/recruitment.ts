import { NEHA_FULL_NAME } from './employees';
import type { Candidate, Vacancy } from './types';

/** ORG-UI-005 creates its own job title for the vacancy (no demo job titles). */
export const RECRUITMENT_JOB_TITLE = 'AQE Recruitment Lead';

export const VACANCY: Vacancy = {
  name: 'AQE Senior SDET - Bengaluru',
  jobTitle: RECRUITMENT_JOB_TITLE,
  description: 'Lead UI and API automation for the payments platform.',
  hiringManager: NEHA_FULL_NAME,
  positions: '2',
};
export const INVALID_POSITIONS = 'abc';

export const CANDIDATE: Candidate = {
  firstName: 'Rohan',
  lastName: 'Deshmukh',
  email: 'rohan.deshmukh@example.com',
  contactNumber: '9876501234',
  keywords: 'Playwright, TypeScript, API',
  notes: 'Referred by the hiring manager',
};
export const CANDIDATE_INVALID = { email: 'rohan.deshmukh', contactNumber: '98-abc' };

export const INTERVIEW = {
  title: 'Technical Round 1 - Playwright',
  interviewer: NEHA_FULL_NAME,
  date: '2027-11-01',
  notes: 'Live coding: Playwright page objects',
};

export const SHORTLIST_NOTE = 'Strong Playwright experience - shortlisted for technical round';
