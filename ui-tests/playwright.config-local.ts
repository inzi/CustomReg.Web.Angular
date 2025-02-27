import { PlaywrightTestConfig, devices, BrowserContext } from '@playwright/test';
import dotenv from 'dotenv';
import CustomHtmlReporter from './CustomHtmlReporter';
import JSONSummaryReporter from './playwright-json-summary-reporter';
import * as fs from 'fs';
import * as path from 'path';

// import reporter from './CustomReporter';

// Read from default ".env" file.
dotenv.config();

/**
 * See https://playwright.dev/docs/test-configuration.
 */

const config: PlaywrightTestConfig = {
  testDir: './tests/events',
  snapshotPathTemplate: '{testDir}/screenshots/{testFilePath}/{arg}{ext}',
  /* Maximum time one test can run for. */
  timeout: 60 * 1000,
  expect: {
    /**
     * Maximum time expect() should wait for the condition to be met.
     * For example in `await expect(locator).toHaveText();`
     */
    timeout: 30000,
    toHaveScreenshot: { maxDiffPixels: 100 },
  },
  /* Run tests in files in parallel */
  fullyParallel: false,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: 1,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [
    ['html', { open: 'never' }],
    ['./playwright-json-summary-reporter.ts', JSONSummaryReporter],
    ['./CustomHtmlReporter.ts', CustomHtmlReporter],
  ],
  // reporter: [['html', { open: 'never' }]],
  /* global script used to populate environment variables */
  // globalSetup: require.resolve('./tests/events/global-setup'),
  // globalTeardown: require.resolve('./tests/events/global-teardown'),
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Maximum time each action such as `click()` can take. Defaults to 0 (no limit). */
    actionTimeout: 0,
    /* Base URL to use in actions like `await page.goto('/')`. */
    baseURL: 'http://localhost:4200',

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
    headless: false,

    // Capture screenshot after each test failure.
    screenshot: 'only-on-failure',

    // Viewport used for all pages in the context.
    viewport: { width: 1920, height: 1080 },

    testIdAttribute: 'id',
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: 'setup',
      testMatch: /.*\.setup\.ts/,
      use: {
        ...devices['Desktop Chrome'],
      },
      //teardown: 'teardown',
    },
    // {
    //   name: 'teardown',
    //   testMatch: /.*\.teardown\.ts/,
    //   use: {
    //     ...devices['Desktop Chrome'],
    //     storageState: 'playwright/.auth/user.json',
    //   },
    // },
    {
      name: 'chromium',
      testMatch: /.*\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        storageState: 'playwright/.auth/user.json',
      },
      dependencies: ['setup'],
    },
  ],
};

export default config;
