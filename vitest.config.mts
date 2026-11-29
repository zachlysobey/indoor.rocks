import { playwright } from "@vitest/browser-playwright";
import { configDefaults, defineConfig } from "vitest/config";

// Two kinds of test: `*.test.ts(x)` run in Node, and `*.browser.test.tsx` run in a real, headless
// Chromium, for what needs real focus, events and layout (the src/app/ui/ wrappers). Visual
// galleries, `*.visual.test.tsx`, have their own config: vitest.visual.config.mts.
export default defineConfig({
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "node",
          exclude: [...configDefaults.exclude, "**/*.browser.test.*", "**/*.visual.test.*"],
        },
      },
      {
        extends: true,
        test: {
          name: "browser",
          include: ["src/**/*.browser.test.tsx"],
          browser: {
            enabled: true,
            provider: playwright(),
            headless: true,
            instances: [{ browser: "chromium" }],
          },
        },
      },
    ],
  },
});
