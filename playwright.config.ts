import { defineConfig, devices } from '@playwright/test';
import { assertSpaStateAllowed } from './support/data/spa';

// Fails before any browser opens or login runs. Suite scripts set SPA_STATE per run.
if (process.env.SPA_STATE?.trim()) assertSpaStateAllowed(process.env.SPA_STATE);

// Local Chromium-based runs open maximized so the window fits the screen. CI keeps a fixed viewport so layouts match run to run.
// Playwright rejects deviceScaleFactor and isMobile from device presets when the viewport is null, so the maximized branch drops them.
const chromiumWindow = process.env.CI
  ? { viewport: { width: 1820, height: 980 } }
  : { viewport: null, launchOptions: { args: ['--start-maximized'] } };
const withoutDeviceEmulation = ({ deviceScaleFactor, isMobile, ...preset }: (typeof devices)['Desktop Chrome']) => preset;

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  timeout: 5 * 60 * 1_000,
  globalTimeout: 0,
  expect: {
    timeout: 60_000,
  },
  testDir: './tests',
  testIgnore: ['unit/**'],
  /* Run tests in files in parallel */
  fullyParallel: false,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: 0,
  /* Opt out of parallel tests on CI. */
  workers: 1,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [
    ['html'],
    // JUnit XML is parsed by TestRail CLI (trcli parse_junit).
    ['junit', { embedAnnotationsAsProperties: true, outputFile: './test-results/junit-report.xml' }],
    // Set by tests/med-spa-suites/lib/run-suite.mjs so each step's results can be merged into one HTML report.
    ...(process.env.SUITE_BLOB ? [['blob', { outputDir: process.env.BLOB_REPORT_DIR ?? './blob-report' }] as const] : []),
  ],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    trace: 'on',
    screenshot: 'only-on-failure',
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: 'chromium',
      use: {
        ...(process.env.CI ? devices['Desktop Chrome'] : withoutDeviceEmulation(devices['Desktop Chrome'])),
        ...chromiumWindow,
        // The SMART fixture starts tracing after login so credentials are not recorded.
        trace: 'off',
      },
    },

    /* Test against mobile viewports. */
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: { ...devices['iPhone 12'] },
    // },

    {
      name: 'msedge',
      use: {
        ...(process.env.CI ? devices['Desktop Edge'] : withoutDeviceEmulation(devices['Desktop Edge'])),
        channel: 'msedge',
        ...chromiumWindow,
        trace: 'off',
      },
    },

    {
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox'],
        viewport: { width: 1820, height: 980 },
        trace: 'off',
      },
    },

    /* Test against branded browsers. */
    // {
    //   name: 'Google Chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    // },
  ],

  /* Run your local dev server before starting the tests */
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});
