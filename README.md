# OrangeHRM UI Automation (Playwright + TypeScript)

UI automation for the OrangeHRM 5 open-source demo (https://opensource-demo.orangehrmlive.com).
It automates test cases **ORG-UI-001 to ORG-UI-005** of the Xray test set. Each test case step is one `test.step` in the report, with the same text as the step's Action.

| ID | Module | Spec | Steps |
|---|---|---|---|
| ORG-UI-001 | PIM | `tests/pim/ORG-UI-001.employee-lifecycle.spec.ts` | 9 |
| ORG-UI-002 | Admin: Job Titles | `tests/admin/ORG-UI-002.job-titles.spec.ts` | 7 |
| ORG-UI-003 | Admin: Locations | `tests/admin/ORG-UI-003.locations.spec.ts` | 9 |
| ORG-UI-004 | Leave | `tests/leave/ORG-UI-004.entitlement-assign-cancel.spec.ts` | 10 |
| ORG-UI-005 | Recruitment | `tests/recruitment/ORG-UI-005.vacancy-to-hire.spec.ts` | 12 |

ORG-UI-006 to ORG-UI-010 (Time, Claim, employee contact details, Qualifications, Directory and Buzz) have **no code on purpose**: they are used to test AI agents that generate and run the scripts themselves.

## Folder structure

```
orangehrm-ui-automation/
├── config/environments.ts        # typed settings from .env (no secrets in code)
├── playwright.config.ts          # "setup" project logs in once; tests reuse the session
├── tests/
│   ├── auth.setup.ts             # UI login -> .auth/admin.json (git-ignored)
│   ├── pim/  admin/  leave/  recruitment/   # one spec per test case
├── src/
│   ├── core/BasePage.ts          # shared parts of every page (menu, top bar, form, table, toast, dialog)
│   ├── components/               # reusable oxd widgets
│   │   ├── OxdForm.ts            # field by label: fill, select, autocomplete, date, errors
│   │   ├── DataTable.ts          # "(N) Records Found", rows, cells, edit/delete/... actions
│   │   ├── FilterPanel.ts        # collapsible search panel: expand, Search, Reset
│   │   ├── Feedback.ts           # toasts and the "Are you Sure?" dialog
│   │   └── Navigation.ts         # left menu and top-bar tabs/drop-downs
│   ├── pages/                    # page objects per module (auth, pim, admin, leave, recruitment)
│   ├── services/OrangeHrmApi.ts  # API v2 clean-up of our fixed test data (never used for assertions)
│   ├── fixtures/index.ts         # injects page objects, api and testData.cleanup into tests
│   ├── data/                     # fixed test data per module + types
│   ├── constants/                # routes, toast / validation / dialog texts
│   └── utils/text.ts
└── .github/workflows/ui-tests.yml
```

## Run it

```bash
npm ci
npx playwright install chromium
cp .env.example .env              # then type the demo's admin username and password into .env
npm run typecheck
npm test                          # all 5 (headless)
npm run test:headed               # watch the browser
npx playwright test tests/pim     # one module
npm run report                    # HTML report with every step, trace, screenshot and video on failure
```

## Design notes

- **Every test is self-contained.** It creates its own data (Employee Ids AQE1001 to AQE1005, names starting with "AQE") and never relies on demo data or on another test.
- **Leave types are the exception to fixed names.** OrangeHRM never lets a deleted leave type name be used again, so ORG-UI-004 creates "AQE Leave <yyyyMMdd-HHmmss>" on every run.
- The demo is **shared by everyone**. That is why:
  - Tests run with **1 worker**.
  - `testData.cleanup(...)` removes leftovers of our own records **before** each test and again **after** it, whatever the result.
  - Every test also deletes its records through the UI as its last steps.
- **Per-test timeout is 6 minutes**, because the shared demo is sometimes very slow. If the demo is down, a test can fail; the next run removes what was left.
- **Filter panels can be collapsed.** `FilterPanel.expand()` clicks the arrow at the top right when the Search button is hidden.
- **Dates use the demo's yyyy-dd-mm format.**
- **Assertions are web-first** (`expect(locator)`), so they auto-retry and need no fixed waits.
- **Credentials only live in `.env` or in CI secrets** (`ORANGEHRM_USERNAME`, `ORANGEHRM_PASSWORD`).
