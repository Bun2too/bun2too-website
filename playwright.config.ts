import { defineConfig, devices } from "@playwright/test";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import {
  COOKIE_CONSENT_NAME,
  createCookieConsent,
} from "./src/lib/cookie-consent";
const consent = createCookieConsent(false);
const fixtureEnv = {
  INSIGHTS_API_ORIGIN: "https://editorial.example.invalid",
  CONTENTFUL_ENABLED: "true",
  CONTENTFUL_SPACE_ID: "fixture-space",
  CONTENTFUL_DELIVERY_TOKEN: "fixture-delivery-token",
  CONTENTFUL_ENVIRONMENT: "qa",
  NODE_OPTIONS: [
    process.env.NODE_OPTIONS,
    `--import=${pathToFileURL(resolve("tests/fixtures/insights-fetch.mjs")).href}`,
  ]
    .filter(Boolean)
    .join(" "),
};
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: "http://localhost:3100",
    trace: "retain-on-failure",
    // Existing flows run as a returning necessary-only visitor. Cookie tests start fresh.
    storageState: {
      cookies: [
        {
          name: COOKIE_CONSENT_NAME,
          value: encodeURIComponent(JSON.stringify(consent)),
          domain: "localhost",
          path: "/",
          expires: consent.expiresAt / 1000,
          httpOnly: false,
          secure: false,
          sameSite: "Lax",
        },
      ],
      origins: [],
    },
  },
  projects: [
    {
      name: "captcha",
      testMatch: "captcha.spec.ts",
      use: {
        ...devices["Desktop Chrome"],
        baseURL: "http://localhost:3101",
      },
    },
    {
      name: "chromium",
      testIgnore: "captcha.spec.ts",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "mobile",
      testIgnore: "captcha.spec.ts",
      use: { ...devices["iPhone 13"], defaultBrowserType: "chromium" },
    },
  ],
  webServer: [
    {
      env: fixtureEnv,
      command: "npx next start --port 3100 --hostname 127.0.0.1",
      url: "http://localhost:3100",
      reuseExistingServer: false,
      timeout: 60000,
    },
    {
      // The CAPTCHA key is fixed when the site is built, so its tests get their own server.
      env: {
        ...fixtureEnv,
        NEXT_PUBLIC_TURNSTILE_SITE_KEY: "1x00000000000000000000AA",
        NEXT_BUILD_DIR: ".next-captcha",
      },
      command: "npx next dev --webpack --port 3101 --hostname 127.0.0.1",
      url: "http://localhost:3101",
      reuseExistingServer: false,
      timeout: 90000,
    },
  ],
});
