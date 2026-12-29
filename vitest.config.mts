import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const path = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@": path("."),
      // Next resolves this package itself; outside Next it isn't installed.
      "server-only": path("./tests/server-only.ts"),
    },
  },
  test: { include: ["tests/**/*.test.ts"], unstubGlobals: true, unstubEnvs: true },
});
