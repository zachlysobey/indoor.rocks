// Compares two renders of the visual galleries (`npm run test:visual`), a PR's base and its head, and
// writes a report for the PR. Used by .github/workflows/visual.yml:
//
//   node scripts/visual-diff.mts compare <baseDir> <headDir> <outDir>
//   node scripts/visual-diff.mts report <outDir> <imagesUrl>
//
// `compare` writes the images worth looking at to <outDir> (changed/<name>/{before,after,diff}.png,
// added/<name>.png, removed/<name>.png) and the lists of names to <outDir>/summary.json.
import fs from "node:fs";
import path from "node:path";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";

export type VisualDiff = { changed: string[]; added: string[]; removed: string[]; unchanged: string[] };

export const marker = "<!-- visual-diff -->";

export function compare(baseDir: string, headDir: string, outDir: string): VisualDiff {
  const base = new Set(pngsIn(baseDir));
  const head = new Set(pngsIn(headDir));
  const diff: VisualDiff = { changed: [], added: [], removed: [], unchanged: [] };

  for (const name of [...new Set([...base, ...head])].toSorted()) {
    if (!base.has(name)) {
      copy(path.join(headDir, name), path.join(outDir, "added", name));
      diff.added.push(name);
    } else if (!head.has(name)) {
      copy(path.join(baseDir, name), path.join(outDir, "removed", name));
      diff.removed.push(name);
    } else {
      const before = PNG.sync.read(fs.readFileSync(path.join(baseDir, name)));
      const after = PNG.sync.read(fs.readFileSync(path.join(headDir, name)));
      const shown = pixelDiff(before, after);
      if (shown) {
        const dir = path.join(outDir, "changed", name.replace(/\.png$/, ""));
        copy(path.join(baseDir, name), path.join(dir, "before.png"));
        copy(path.join(headDir, name), path.join(dir, "after.png"));
        fs.writeFileSync(path.join(dir, "diff.png"), PNG.sync.write(shown));
        diff.changed.push(name);
      } else {
        diff.unchanged.push(name);
      }
    }
  }

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "summary.json"), JSON.stringify(diff, null, 2));
  return diff;
}

export function hasChanges({ changed, added, removed }: VisualDiff) {
  return changed.length + added.length + removed.length > 0;
}

const section = (title: string, names: string[]) =>
  names.length ? [`**${title}**`, ...names.map(name => `- ${label(name)}`), ""] : [];

// The PR comment, found again by its marker to be updated rather than added to.
export function report(diff: VisualDiff, imagesUrl: string) {
  if (!hasChanges(diff)) return `${marker}\n**No visual changes** in ${diff.unchanged.length} screenshots.\n`;
  return [
    marker,
    "### Visual changes",
    "",
    ...section("Changed", diff.changed),
    ...section("Added", diff.added),
    ...section("Removed", diff.removed),
    `${diff.unchanged.length} unchanged. [Before, after and diff images](${imagesUrl})`,
    "",
  ].join("\n");
}

// `src/app/ui/MultiSelect.visual.test.tsx/open.png` → `MultiSelect › open`
export function label(name: string) {
  const [file, ...rest] = name.split("/").slice(-2);
  return `${file.replace(/\.visual\.test\.tsx$/, "")} › ${rest.join("/").replace(/\.png$/, "")}`;
}

// A picture of where two screenshots differ, or null if they don't. Any pixel counts: both are
// rendered by the same machine in the same run, so they're identical unless the UI changed, and the
// site's quiet colours (a pill on the background) fall under pixelmatch's default threshold.
// Screenshots of different sizes are compared on a canvas big enough for both.
function pixelDiff(before: PNG, after: PNG): PNG | null {
  const width = Math.max(before.width, after.width);
  const height = Math.max(before.height, after.height);
  const shown = new PNG({ width, height });
  const different = pixelmatch(
    fit(before, width, height).data,
    fit(after, width, height).data,
    shown.data,
    width,
    height,
    { threshold: 0, includeAA: true },
  );
  return different > 0 || before.width !== after.width || before.height !== after.height ? shown : null;
}

function fit(image: PNG, width: number, height: number) {
  if (image.width === width && image.height === height) return image;
  const canvas = new PNG({ width, height });
  PNG.bitblt(image, canvas, 0, 0, image.width, image.height, 0, 0);
  return canvas;
}

function pngsIn(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter(name => name.endsWith(".png"))
    .map(name => name.split(path.sep).join("/"));
}

function copy(from: string, to: string) {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
}

if (import.meta.main) {
  const [command, ...args] = process.argv.slice(2);
  if (command === "compare") {
    const [baseDir, headDir, outDir] = args;
    const diff = compare(baseDir, headDir, outDir);
    console.log(hasChanges(diff) ? "visual changes" : "no visual changes");
  } else if (command === "report") {
    const [outDir, imagesUrl] = args;
    const diff: VisualDiff = JSON.parse(fs.readFileSync(path.join(outDir, "summary.json"), "utf8"));
    process.stdout.write(report(diff, imagesUrl));
  } else {
    console.error("usage: visual-diff.mts compare <baseDir> <headDir> <outDir> | report <outDir> <imagesUrl>");
    process.exit(1);
  }
}
