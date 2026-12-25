import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  timeout: 180_000,
  expect: { timeout: 30_000 },
  reporter: [["list"]],
  use: {
    baseURL: "http://localhost:3000",
    headless: true,
    screenshot: "off",
  },
  webServer: {
    command: "pnpm start",
    port: 3000,
    timeout: 90_000,
    reuseExistingServer: true,
  },
});
