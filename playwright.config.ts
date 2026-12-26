import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "e2e",
  timeout: 45000,
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:5173",
    viewport: { width: 1440, height: 940 },
  },
  projects: [
    {
      name: "chromium",
      use: {
        browserName: "chromium",
        launchOptions: { executablePath: process.env.CHROMIUM_PATH },
      },
    },
    { name: "webkit", grep: /smoke/, use: { browserName: "webkit" } },
  ],
  webServer: {
    command: "pnpm preview --port 5173 --host 127.0.0.1 --strictPort",
    url: "http://127.0.0.1:5173",
  },
});
