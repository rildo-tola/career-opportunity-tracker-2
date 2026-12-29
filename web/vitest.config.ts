import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Run tests in Node (no browser/DOM needed for schemas, queries, and actions).
    environment: "node",
    // Automatically reset mock call history between tests.
    clearMocks: true,
  },
  resolve: {
    alias: {
      // Match the "@/*" path alias from tsconfig.json so imports work the same in tests.
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
