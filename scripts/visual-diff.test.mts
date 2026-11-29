import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { PNG } from "pngjs";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { compare, label, marker, report } from "./visual-diff.mjs";

let root: string;
const dir = (name: string) => path.join(root, name);
const files = (name: string) =>
  fs
    .readdirSync(dir(name), { recursive: true, encoding: "utf8" })
    .filter(file => file.endsWith(".png"))
    .toSorted();

// A solid-colour PNG, saved under `<set>/<name>`.
function png(set: string, name: string, { width = 4, height = 4, red = 0 } = {}) {
  const image = new PNG({ width, height });
  for (let i = 0; i < image.data.length; i += 4) image.data.set([red, 0, 0, 255], i);
  const file = path.join(dir(set), name);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, PNG.sync.write(image));
}

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "visual-diff-"));
});

afterEach(() => {
  fs.rmSync(root, { recursive: true, force: true });
});

describe("compare", () => {
  it("sorts screenshots into changed, added, removed and unchanged", () => {
    png("base", "a/same.png");
    png("head", "a/same.png");
    png("base", "a/recoloured.png");
    png("head", "a/recoloured.png", { red: 255 });
    png("base", "a/resized.png");
    png("head", "a/resized.png", { height: 6 });
    png("base", "a/gone.png");
    png("head", "a/new.png");

    expect(compare(dir("base"), dir("head"), dir("out"))).toEqual({
      changed: ["a/recoloured.png", "a/resized.png"],
      added: ["a/new.png"],
      removed: ["a/gone.png"],
      unchanged: ["a/same.png"],
    });
  });

  it("writes only the images worth looking at, and the summary", () => {
    png("base", "a/same.png");
    png("head", "a/same.png");
    png("base", "a/recoloured.png");
    png("head", "a/recoloured.png", { red: 255 });
    png("base", "a/gone.png");
    png("head", "a/new.png");

    const diff = compare(dir("base"), dir("head"), dir("out"));

    expect(files("out")).toEqual([
      "added/a/new.png",
      "changed/a/recoloured/after.png",
      "changed/a/recoloured/before.png",
      "changed/a/recoloured/diff.png",
      "removed/a/gone.png",
    ]);
    expect(JSON.parse(fs.readFileSync(path.join(dir("out"), "summary.json"), "utf8"))).toEqual(diff);
  });

  it("counts the faintest change", () => {
    png("base", "faint.png", { red: 240 });
    png("head", "faint.png", { red: 241 });
    expect(compare(dir("base"), dir("head"), dir("out")).changed).toEqual(["faint.png"]);
  });

  it("makes the diff of differently sized screenshots as big as both", () => {
    png("base", "wide.png", { width: 8 });
    png("head", "wide.png", { height: 6 });
    compare(dir("base"), dir("head"), dir("out"));
    const shown = PNG.sync.read(fs.readFileSync(path.join(dir("out"), "changed/wide/diff.png")));
    expect([shown.width, shown.height]).toEqual([8, 6]);
  });

  it("treats a base with no screenshots, as before the galleries existed, as empty", () => {
    png("head", "a/new.png");
    expect(compare(dir("missing"), dir("head"), dir("out"))).toMatchObject({ added: ["a/new.png"] });
  });
});

describe("report", () => {
  const url = "https://example.com/images";

  it("lists what changed, by component and screenshot, with a link to the images", () => {
    const text = report(
      {
        changed: ["src/app/ui/MultiSelect.visual.test.tsx/open.png"],
        added: ["src/app/ui/Other.visual.test.tsx/variants.png"],
        removed: [],
        unchanged: ["src/app/ui/MultiSelect.visual.test.tsx/variants.png"],
      },
      url,
    );
    expect(text.startsWith(marker)).toBe(true);
    expect(text).toContain("**Changed**\n- MultiSelect › open");
    expect(text).toContain("**Added**\n- Other › variants");
    expect(text).not.toContain("Removed");
    expect(text).toContain(`1 unchanged. [Before, after and diff images](${url})`);
  });

  it("says so when nothing changed, without a link to images there's no need for", () => {
    const text = report({ changed: [], added: [], removed: [], unchanged: ["a/b.png", "a/c.png"] }, url);
    expect(text).toBe(`${marker}\n**No visual changes** in 2 screenshots.\n`);
  });
});

describe("label", () => {
  it("names a screenshot by its component and state", () => {
    expect(label("src/app/ui/MultiSelect.visual.test.tsx/no-matches.png")).toBe("MultiSelect › no-matches");
  });
});
