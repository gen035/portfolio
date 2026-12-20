import { defineConfig, devices } from '@playwright/test';

// Dedicated port, never a reused server: a dev server on :3000 (or another session's) would
// otherwise be tested instead of this production build.
const PORT = Number(process.env.E2E_PORT ?? 3100);
const baseURL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL, trace: 'retain-on-failure' },
  webServer: {
    command: `npm run build && npm run start -- --port ${PORT}`,
    port: PORT,
    reuseExistingServer: false,
    timeout: 240_000,
    env: {
      CONTENT_SOURCE: 'snapshot',
      // Visual stress runs build from an alternate snapshot directory (see npm run e2e:stress).
      CONTENT_SNAPSHOT_DIR: process.env.E2E_SNAPSHOT_DIR ?? '',
      NEXT_PUBLIC_SITE_URL: baseURL,
      NEXT_PUBLIC_ENABLE_ANALYTICS: 'true',
      NEXT_PUBLIC_GA_MEASUREMENT_ID: 'G-TEST000000',
      NEXT_PUBLIC_EMAILJS_ALLOW_NON_PRODUCTION: 'true',
      NEXT_PUBLIC_EMAILJS_SERVICE_ID: 'service_test',
      NEXT_PUBLIC_EMAILJS_TEMPLATE_ID: 'template_test',
      NEXT_PUBLIC_EMAILJS_PUBLIC_KEY: 'public_test',
    },
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] }, testIgnore: /visual\.spec/ },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, testIgnore: /visual\.spec/ },
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, testIgnore: /visual\.spec/ },
    { name: 'mobile-chrome', use: { ...devices['Pixel 7'] }, testIgnore: /visual\.spec/ },
    { name: 'mobile-safari', use: { ...devices['iPhone 14'] }, testIgnore: /visual\.spec/ },
    { name: 'visual', use: { ...devices['Desktop Chrome'] }, testMatch: /visual\.spec/ },
  ],
});
