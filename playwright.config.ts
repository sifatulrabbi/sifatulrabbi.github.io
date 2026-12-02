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
    command: `bunx vite build --outDir .e2e/build --emptyOutDir && bunx vite preview --outDir .e2e/build --port ${port} --strictPort`,
    url: `http://localhost:${port}`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
