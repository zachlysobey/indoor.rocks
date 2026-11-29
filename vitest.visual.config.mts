import path from "node:path";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

// Visual galleries, `*.visual.test.tsx`: components rendered in a real Chromium, each gallery or
// state saved as a PNG in .visual/. Nothing is compared here; CI renders a PR and its base and diffs
// the two sets (.github/workflows/visual.yml).
export default defineConfig({
  test: {
    name: "visual",
    include: ["src/**/*.visual.test.tsx"],
    setupFiles: ["src/visual/setup.ts"],
    // With the last gallery gone, there's still a base to report as removed.
    passWithNoTests: true,
    // toMatchScreenshot is used for its wait for a stable picture, then always saves what it got.
    update: true,
    browser: {
      enabled: true,
      provider: playwright(),
      headless: true,
      viewport: { width: 1024, height: 768 },
      instances: [{ browser: "chromium" }],
      expect: {
        toMatchScreenshot: {
          resolveScreenshotPath: ({ root, testFileDirectory, testFileName, arg, ext }) =>
            path.join(root, ".visual", testFileDirectory, testFileName, `${arg}${ext}`),
        },
      },
    },
  },
});
