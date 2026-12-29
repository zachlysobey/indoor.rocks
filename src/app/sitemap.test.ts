import { readdirSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { describe, expect, it } from "vitest";
import { gymRoutes } from "./climbing-gyms/gymRoutes";
import { getData } from "./getData";
import { gymSlug } from "./gymSlug";
import sitemap from "./sitemap";
import { siteUrl } from "./siteUrl";

const urls = sitemap().map(entry => entry.url);

// Every page.tsx in the app with no [dynamic] segment, as the path it's served at.
const staticPages = readdirSync(__dirname, { recursive: true, encoding: "utf8" })
  .filter(file => /(^|\/)page\.tsx$/.test(file) && !file.includes("["))
  .map(file => `/${file.replace(/page\.tsx$/, "")}`);

type Page = {
  metadata?: Metadata;
  generateMetadata?: (props: { params: Promise<Record<string, string>> }) => Promise<Metadata>;
};

// Each gym's page, by its path: one page.tsx, and a slug for its params.
const gymSlugs = new Map(getData().climbingGyms.map(gym => [gymRoutes.page(gymSlug(gym)), gymSlug(gym)]));

// What a page sets itself, not what it inherits from the layout: Next merges the two, so a page
// without its own description shows the site-wide one.
async function ownMetadata(url: string): Promise<Metadata> {
  const path = new URL(url).pathname;
  const gym = gymSlugs.get(path);
  const params: Record<string, string> = gym ? { gym } : {};
  const page: Page = await import(join(__dirname, gym ? "climbing-gym/[gym]" : path, "page.tsx"));
  return page.generateMetadata
    ? page.generateMetadata({ params: Promise.resolve(params) })
    : (page.metadata ?? {});
}

function canonicalUrl({ alternates }: Metadata): string | undefined {
  const canonical = alternates?.canonical;
  const href = typeof canonical === "string" || canonical instanceof URL ? canonical : canonical?.url;
  return href === undefined ? undefined : new URL(href, siteUrl).href;
}

describe("sitemap", () => {
  it("lists every page", () => {
    expect(staticPages.length).toBeGreaterThan(0);
    for (const page of staticPages) expect(urls).toContain(`https://indoor.rocks${page}`);
  });

  it("lists every gym's page", () => {
    for (const gym of getData().climbingGyms)
      expect(urls).toContain(`https://indoor.rocks${gymRoutes.page(gymSlug(gym))}`);
  });

  it("lists each URL once", () => {
    expect(new Set(urls).size).toBe(urls.length);
  });

  // Without one, Google picks its own and may leave a page out as a duplicate.
  it("gives every page it lists a canonical URL, its own", async () => {
    for (const url of urls) expect(canonicalUrl(await ownMetadata(url)), url).toBe(url);
  });

  it("gives every page it lists a description of its own", async () => {
    for (const url of urls) expect((await ownMetadata(url)).description, url).toBeTruthy();
  });
});
