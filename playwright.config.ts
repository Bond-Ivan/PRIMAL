import { defineConfig } from "@playwright/test";

const externalBaseURL = process.env.PRIMAL_E2E_BASE_URL;

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 120_000,
  use: { baseURL: externalBaseURL ?? "http://127.0.0.1:4173" },
  projects: [
    { name: "chromium", use: { browserName: "chromium", channel: "chrome" } },
    { name: "webkit", use: { browserName: "webkit" } },
  ],
  webServer: externalBaseURL
    ? undefined
    : {
        command: "npm run dev -- --port 4173",
        url: "http://127.0.0.1:4173",
        reuseExistingServer: !process.env.CI,
      },
});
