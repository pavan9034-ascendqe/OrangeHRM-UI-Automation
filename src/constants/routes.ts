/** Application paths, relative to BASE_URL. */
export const ROUTES = {
  login: '/web/index.php/auth/login',
  dashboard: '/web/index.php/dashboard/index',
  employeeList: '/web/index.php/pim/viewEmployeeList',
  personalDetails: /\/pim\/viewPersonalDetails\/empNumber\/\d+/,
  jobTitles: /\/admin\/viewJobTitleList/,
  locations: /\/admin\/viewLocations/,
  skills: /\/admin\/viewSkills/,
  addSkill: /\/admin\/saveSkills/,
  directory: /\/directory\/viewDirectory/,
  entitlements: /\/leave\/viewLeaveEntitlements/,
  leaveTypes: /\/leave\/leaveTypeList/,
  vacancyEdit: /\/recruitment\/addJobVacancy\/\d+/,
  candidateProfile: /\/recruitment\/addCandidate\/\d+/,
} as const;

/** REST API v2 base, used only for test-data set-up and clean-up. */
export const API_BASE = '/web/index.php/api/v2';
