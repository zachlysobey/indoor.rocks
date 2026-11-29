import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { linkPageChecks } from "../linkPageChecks";
import IndoorClimbingTvPage from "./page";

describe("indoor climbing TV page", () => {
  linkPageChecks(IndoorClimbingTvPage);
});

// The page decides when it's imported, so import a fresh copy at the given time.
async function renderAt(time: string) {
  vi.setSystemTime(new Date(time));
  vi.resetModules();
  const { default: Page } = await import("./page");
  return renderToStaticMarkup(<Page />);
}

describe("Pro Climbing League 2027 callout", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows through the London final", async () => {
    expect(await renderAt("2027-03-20T23:59:00Z")).toContain("2027 season");
  });

  it("is gone once the season is over", async () => {
    expect(await renderAt("2027-03-21T00:00:00Z")).not.toContain("2027 season");
  });
});
