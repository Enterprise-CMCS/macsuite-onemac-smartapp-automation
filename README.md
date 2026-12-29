# OneMAC SmartApp Automation

Playwright end-to-end automation for two related Medicaid workflows:

- **OneMAC**: creates a State Plan Amendment (SPA) submission and records its confirmed SPA ID.
- **SMART (Salesforce)**: opens the latest confirmed SPA and runs role-based workflow steps against it.

The goal is to create a OneMAC submission once per new sequential SPA ID, persist that ID locally, and let separate SMART test runs reuse it without recreating a submission or depending on OneMAC.


## Framework Architecture

```text
Playwright config
├── projects: chromium, msedge, firefox
├── reporters: html, junit, blob (suite merge only)
└── use: trace, screenshots, viewport
Projects and configs
├── OneMAC project (chromium, OneMAC specs only)
└── Report-merge config (combines step reports)
Test files (*.spec.ts)
├── OneMAC specs (SPA creation, RAI, status)
├── SMART specs (role workflows)
└── Unit specs (ID and record logic)
Custom test fixture (test.extend)
├── Option: smartRole (set per spec with test.use)
├── Fixtures: spaTarget, spaId, spaStore, onemacSubmission
├── page: role login, trace starts after login (local runs only; skipped when CI is set)
├── Page-object fixtures: navigation, recordSearch, spaRecord
└── afterEach hook: failure screenshot for TestRail
Page objects and helpers
├── Page objects (SMART navigation, record search, SPA record, sections)
├── Auth helpers (logins, TOTP)
├── Config (environment, URLs, roles)
└── Data (SPA ID allocation, record store)
Outputs
├── Persistent SPA record store
└── Reports and JUnit results
Suite runner (outside Playwright)
└── npm scripts → suite runners → step results merged into one report
```

> **Custom fixtures** are defined in `test.extend` and used by specs in place of raw `page` setup. `smartRole` picks the login role. `spaTarget`, `spaId`, `spaStore`, and `onemacSubmission` supply the SPA under test and its saved details. `page` logs in and starts tracing. `navigation`, `recordSearch`, and `spaRecord` provide page objects. A failure hook attaches a screenshot to the TestRail result.

Test structure

```text
tests/
├── onemac/                          one product per folder
│   ├── chip-spa/                    program type
│   │   ├── status/                  Under Review and final-review checks
│   │   └── workflow/                specs for creating the SPA
│   └── med-spa/
│       ├── workflow/                create, respond to RAI, withdraw RAI
│       └── status/                  status and final-review checks
├── smart/
│   └── med-spa/                     one folder per role
│       ├── intake/                  intake and SME assignment
│       ├── srt/                     review team recommendations
│       ├── cpoc/                    recommendations and RAI controls
│       ├── group-director/          concur, disapprove, return
│       ├── division-director/       approve, return, companion letter
│       └── super-user/              split SPA steps
├── smoke/                           login check
├── unit/                            local ID and record checks
└── med-spa-suites/                  ordered suites (run in sequence)
    ├── run-suite-*.mjs              one file per suite, steps in order
    └── lib/                         shared suite runner and notifications
```

## CI Architecture

```text
CI triggers
├── push and pull request → quality checks
├── manual live CI → checked med suites (one suite runs one lane; two or more run two lanes, with lane 2 delayed 40s, then summary); run-suite-chip checkboxes run the CHIP suites on GA
└── manual regression → full med regression (med_spa checkbox runs two lanes, then summary); chip_spa checkbox runs the CHIP approval suite on SC, alongside the med lanes if both are checked
Reusable suite job
├── environment: live QA, one run per SPA state at a time
├── restore saved SPA state (ci-state branch)
├── install dependencies and browser, set Central timezone
├── run suite
├── save SPA state back to ci-state (retries on conflict)
└── upload reports as artifacts (30-day retention)
Summary job (regression and multi-lane live CI)
├── Teams summary
└── TestRail upload
External systems
├── OneMAC QA
├── Salesforce SMART QA
├── Teams webhook
└── TestRail
Secrets
└── role credentials and TOTP seeds, from the environment
```

## Project Layout

```text
support/
  auth/                      OneMAC and SMART login helpers, TOTP
  config/                    Environment variables, URLs, role registry
  data/                      SPA ID allocation, record store, attachment list
  documents/upload/          Sample files for OneMAC title-matched uploads
  documents/additional/      Sample files for OneMAC "Other" uploads
  fixtures/smart.fixture.ts  Role-aware authenticated page fixture
  ui/smart/                  SMART page objects and record sections
docs/test-authoring.md       Guide for capturing and adding SMART tests
scripts/checks/check-customizations.cjs
```

## Useful Commands

```sh
npm run test:list
npm run quality
npm run spa:current
SF_ROLE=INTAKE npx playwright test tests/smart/med-spa/intake/intake.spec.ts --headed --project=chromium
SF_ROLE=CPOC npm run test:smart -- intake.spec.ts --headed
npm run test:onemac -- --list
npx playwright test --config=playwright.unit.config.ts
SPA_STATE=CA npx playwright test --project=chromium --headed
```

`--headed` displays the browser; `--project=chromium` selects the browser project. Append `--list` to discover tests without logging in or changing the application.

## Configurations

- `playwright.config.ts`: default Playwright suite (SMART and OneMAC), Chromium only, one worker, no retries.
- `playwright.unit.config.ts`: local unit checks.

## Important Notes

- Test traces, reports, and captures contain session cookies and record data. Keep `test-results/`, `playwright-report/`, `blob-report/`, and `playwright/` private.
- Do not run concurrent OneMAC creators against the same record range.
- Deleting `playwright/.records/` loses sequence and handoff history.
- Credentials are read from the environment. Do not place them in chat, browser-tool arguments, or committed files.
- Live CI execution, secret injection, and scheduled daily runs are not configured yet.
