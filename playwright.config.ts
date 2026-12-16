import { defineConfig, devices } from "@playwright/test";

const useRunningServers = process.env.E2E_REUSE_SERVERS === "1";
const baseURL = process.env.E2E_BASE_URL || "http://127.0.0.1:3000";
const frontendPort = new URL(baseURL).port || "3000";
const backendURL = process.env.E2E_BACKEND_URL || "http://127.0.0.1:8000";

const backendPort = new URL(backendURL).port || "8000";

export default defineConfig({
  testDir: "./e2e",
  outputDir: process.env.PLAYWRIGHT_OUTPUT_DIR || "test-results",
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  workers: 1,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  timeout: 180_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL,
    channel: "chrome",
    video: "off",
    headless: true,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], channel: "chrome", viewport: { width: 1440, height: 900 } },
    },
    {
      name: "mobile",
      use: { ...devices["iPhone 13"], browserName: "chromium", channel: "chrome" },
    },
  ],
  webServer: useRunningServers ? undefined : [
    {
      command: `cd ../backend && python3 manage.py runserver 127.0.0.1:${backendPort} --noreload`,
      url: `${backendURL}/health/`,
      reuseExistingServer: false,
      timeout: 120_000,
    },
    {
      command: `node node_modules/next/dist/bin/next dev --turbopack -p ${frontendPort}`,
      env: { BACKEND_INTERNAL_URL: backendURL },
      port: Number(frontendPort),
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
});
