import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [reactRouter()],
  resolve: { tsconfigPaths: true },
  // With no index.html to start from, Vite would find packages only as pages
  // ask for them, and reload the page each time.
  optimizeDeps: { entries: ["src/**/*.{ts,tsx}"] },
  server: {
    port: 3000,
  },
});
