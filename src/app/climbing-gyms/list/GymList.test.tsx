import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getData } from "../../getData";
import { gymChains } from "../../gymChains";
import { gymSlug } from "../../gymSlug";
import { countries } from "../../regions";
import { gymRoutes } from "../gymRoutes";
import { byName, filterGyms, noFilter, type GymFilter } from "./gymFilter";
import { chainOptions, GymList } from "./GymList";

// gymFilter.test.ts covers what matches; this covers what's shown.
const gyms = getData().climbingGyms;

const render = (props: Partial<Parameters<typeof GymList>[0]> = {}) =>
  renderToStaticMarkup(<GymList gyms={gyms} {...props} />);

const linkedPages = (html: string) => [...html.matchAll(/<a href="([^"]*)"/g)].map(([, href]) => href);
const pages = (shown: typeof gyms) => shown.map(gym => gymRoutes.page(gymSlug(gym)));
const status = (html: string) => html.match(/<output[^>]*>([^<]*)</)?.[1];
const unescape = (html: string) => html.replaceAll("&amp;", "&").replaceAll("&#x27;", "'").replaceAll("&quot;", '"');
const filters = (html: string) => html.match(/<details[^>]*>.*?<\/details>/)?.[0] ?? "";

describe("GymList", () => {
  it("starts with every gym, by region", () => {
    const html = render();
    expect(status(html)).toBe(`${gyms.length} gyms`);
    expect(html).toContain('<option value="region" selected="">');
    expect(new Set(linkedPages(html))).toEqual(new Set(pages(gyms)));
  });

  it("shows only the gyms that match, with how many", () => {
    const filter: GymFilter = { ...noFilter, query: "boulder", country: "US", amenities: ["bouldering"] };
    const shown = filterGyms(gyms, filter);
    expect(shown.length).toBeGreaterThan(0);
    expect(shown.length).toBeLessThan(gyms.length);

    const html = render({ initialFilter: filter });
    expect(status(html)).toBe(`${shown.length} of ${gyms.length} gyms`);
    expect(new Set(linkedPages(html))).toEqual(new Set(pages(shown)));
    expect(html).toContain('value="boulder"');
    expect(html).toMatch(/<input type="checkbox" checked=""\/>Bouldering</);
    expect(html).toContain('<option value="US" selected="">United States</option>');
  });

  it("offers every country, or any", () => {
    const options = [...filters(render()).matchAll(/<option value="([^"]*)"/g)].map(([, value]) => value);
    expect(options).toEqual(["", ...countries.map(country => country.code)]);
  });

  it("offers independents, in italics, then the chains biggest first, each with its count", () => {
    const [first, ...rest] = chainOptions(gyms);
    const independents = gyms.filter(gym => !gym.parent).length;
    expect(first).toEqual({ value: "", text: "Independent", label: <em>Independent</em>, detail: `(${independents})` });
    expect(rest).toEqual(
      gymChains(gyms).map(({ company, gyms: memberGyms }) => ({ value: company.name, text: company.name, detail: `(${memberGyms.length})` })),
    );
  });

  it("shows the chains it starts filtering by as pills in the chain box", () => {
    const [biggest] = gymChains(gyms);
    const html = filters(render({ initialFilter: { ...noFilter, chains: [biggest.company.name, ""] } }));
    expect(html).toMatch(/<label[^>]*>Chain<\/label>/);
    const pills = [...html.matchAll(/role="row" aria-label="([^"]*)"/g)].map(([, name]) => unescape(name));
    expect(pills).toEqual([biggest.company.name, "Independent"]);
  });

  it("keeps the filters behind a closed disclosure, until it starts filtering", () => {
    expect(filters(render())).toMatch(/^<details class="[^"]*">/);
    expect(filters(render())).toMatch(/<summary>Filters<\/summary>/);
    expect(filters(render())).toContain('type="checkbox"');

    const html = filters(render({ initialFilter: { ...noFilter, country: "CA", amenities: ["bouldering", "lead"] } }));
    expect(html).toMatch(/^<details [^>]*open=""/);
    expect(html).toMatch(/<summary>Filters<span[^>]*>3<\/span><\/summary>/);
  });

  it("keeps the search plain, with how it works in a popover", () => {
    const html = render();
    expect(html).toContain('placeholder="Search gyms"');
    const target = html.match(/<button [^>]*popoverTarget="([^"]+)"[^>]*aria-label="How search works"/i)?.[1];
    expect(target).toBeTruthy();
    expect(html).toMatch(new RegExp(`<div id="${target}" popover="auto"[^>]*>[^<]*name, city, region, country and chain`));
  });

  it("labels the sort as a sort", () => {
    expect(render()).toMatch(/<label[^>]*><span>Sort by<\/span><select>/);
  });

  it("says when nothing matches", () => {
    const html = render({ initialFilter: { ...noFilter, query: "no such gym anywhere" } });
    expect(status(html)).toBe("No gyms match");
    expect(linkedPages(html)).toEqual([]);
  });

  it("lists A–Z in one list, without region headings", () => {
    const html = render({ initialSort: "name" });
    expect(linkedPages(html)).toEqual(pages(byName(gyms)));
    expect(html).not.toMatch(/<h[34]/);
  });
});
