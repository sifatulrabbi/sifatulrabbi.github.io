import { defineConfig } from "@playwright/test";

const port = 4174;

export default defineConfig({
  testDir: "e2e",
  testMatch: "**/*.e2e.ts",
  outputDir: ".e2e/test-results",
  fullyParallel: true,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${port}`,
    channel: "chrome",
  },
  webServer: {
    command: `bunx react-router build && bun e2e/serve.ts .e2e/build/client ${port} ${port + 1}`,
    env: { BUILD_DIRECTORY: ".e2e/build" },
    url: `http://localhost:${port}`,
    reuseExistingServer: false,
    timeout: 120_000,
    gracefulShutdown: { signal: "SIGTERM", timeout: 5_000 },
  },
});
