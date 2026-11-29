"use client";

import { useId, useMemo, useState } from "react";
import { amenityMap, type AmenityName } from "../../data/amenityMap";
import type { ClimbingGym } from "../../dataModel";
import { gymSlug } from "../../gymSlug";
import { countries, gymsByCountry } from "../../regions";
import { MultiSelect, type MultiSelectOption } from "../../ui/MultiSelect";
import { gymRoutes } from "../gymRoutes";
import {
  byName,
  chainChoices,
  filterCount,
  filterGyms,
  independent,
  noFilter,
  sorts,
  type GymFilter,
  type GymSort,
} from "./gymFilter";
import { isGymSort } from "./isGymSort";
import styles from "./page.module.css";

type Props = {
  gyms: ClimbingGym[];
  // The state it starts in. The prerendered page starts with every gym, by region.
  initialFilter?: GymFilter;
  initialSort?: GymSort;
};

// amenityMap is a literal, so its keys are exactly the amenity names.
// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- Object.keys returns string[] for any object
const amenityNames = Object.keys(amenityMap) as AmenityName[];

// The chains filter's options: independents, in italics, then the chains biggest first, each with
// its gym count.
export const chainOptions = (gyms: ClimbingGym[]): MultiSelectOption[] =>
  chainChoices(gyms).map(({ chain, count }) =>
    chain === independent
      ? { value: chain, text: "Independent", label: <em>Independent</em>, detail: `(${count})` }
      : { value: chain, text: chain, detail: `(${count})` },
  );

// The list with the value added, or taken out if it's there.
const toggled = <T,>(list: T[], value: T): T[] =>
  list.includes(value) ? list.filter(other => other !== value) : [...list, value];

// A plain <a>, not <Link>: Link would prefetch every gym page in view, which here is all of them.
const GymLink = ({ gym }: { gym: ClimbingGym }) => <a href={gymRoutes.page(gymSlug(gym))}>{gym.name}</a>;

// Every gym, searchable, sorted by region or by name, and filterable by country, chain and amenity
// behind a disclosure.
export function GymList({ gyms, initialFilter = noFilter, initialSort = "region" }: Props) {
  const [filter, setFilter] = useState(initialFilter);
  const [sort, setSort] = useState(initialSort);
  const shown = useMemo(() => filterGyms(gyms, filter), [gyms, filter]);
  const filtering = filterCount(filter);
  const chains = useMemo(() => chainOptions(gyms), [gyms]);


  return (
    <>
      <search className={styles.controls}>
        <div className={styles.search}>
          <input
            type="search"
            aria-label="Search gyms"
            placeholder="Search gyms"
            value={filter.query}
            onChange={event => setFilter(current => ({ ...current, query: event.target.value }))}
          />
          <SearchHelp />
        </div>
        <label className={styles.field}>
          <span>Sort by</span>
          <select
            value={sort}
            onChange={event => {
              if (isGymSort(event.target.value)) setSort(event.target.value);
            }}
          >
            {Object.entries(sorts).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        {/* Starts open only if it starts filtering; after that, the visitor opens and closes it. */}
        <details className={styles.filters} open={filterCount(initialFilter) > 0}>
          <summary>
            Filters
            {filtering > 0 && <span className={styles.badge}>{filtering}</span>}
          </summary>
          <label className={styles.field}>
            <span>Country</span>
            <select
              value={filter.country}
              onChange={event => setFilter(current => ({ ...current, country: event.target.value }))}
            >
              <option value="">Any</option>
              {countries.map(country => (
                <option key={country.code} value={country.code}>
                  {country.name}
                </option>
              ))}
            </select>
          </label>
          <MultiSelect
            label="Chain"
            placeholder="Search chains"
            options={chains}
            value={filter.chains}
            onChange={picked => setFilter(current => ({ ...current, chains: picked }))}
          />
          <fieldset className={styles.amenities}>
            <legend>Has</legend>
            {amenityNames.map(name => (
              <label key={name}>
                <input
                  type="checkbox"
                  checked={filter.amenities.includes(name)}
                  onChange={() => setFilter(current => ({ ...current, amenities: toggled(current.amenities, name) }))}
                />
                {amenityMap[name].label}
              </label>
            ))}
          </fieldset>
        </details>
      </search>
      <output className={styles.status}>
        {shown.length === 0
          ? "No gyms match"
          : shown.length === gyms.length
            ? `${gyms.length} gyms`
            : `${shown.length} of ${gyms.length} gyms`}
      </output>
      {sort === "name" ? <ByName gyms={shown} /> : <ByRegion gyms={shown} />}
    </>
  );
}

// An "i" in the search box that toggles a note on what the search looks through. A native popover,
// so it needs no state, and closes on Escape or a click outside.
function SearchHelp() {
  const id = useId();
  return (
    <>
      <button type="button" className={styles.help} popoverTarget={id} aria-label="How search works">
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
          <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M8 7v4.5M8 4.5v.01" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      </button>
      <div id={id} popover="auto" className={styles.helpText}>
        Searches each gym’s name, city, region, country and chain. Each word narrows it: “boulder denver”
        finds gyms matching both.
      </div>
    </>
  );
}

// One list, A–Z, each gym with where it is, since there are no headings to say.
function ByName({ gyms }: { gyms: ClimbingGym[] }) {
  return (
    <ul className={styles.columns}>
      {byName(gyms).map(gym => (
        <li key={gymSlug(gym)}>
          <GymLink gym={gym} />
          <span className={styles.where}>
            {gym.address.city}, {gym.address.region}
          </span>
        </li>
      ))}
    </ul>
  );
}

// By country then region, each country's regions in as many columns as fit.
function ByRegion({ gyms }: { gyms: ClimbingGym[] }) {
  return gymsByCountry(gyms).map(country => (
    <section key={country.id} aria-labelledby={`country-${country.id}`}>
      <h3 id={`country-${country.id}`} className={styles.country}>
        <span>{country.name}</span>
        <span className={styles.count}>{country.gymCount}</span>
      </h3>
      <div className={styles.columns}>
        {country.regions.map(group => (
          <section key={group.id} aria-labelledby={`region-${group.id}`}>
            <h4 id={`region-${group.id}`}>
              <span>{group.name}</span>
              <span className={styles.count}>{group.gyms.length}</span>
            </h4>
            <ul>
              {group.gyms.map(gym => (
                <li key={gymSlug(gym)}>
                  <GymLink gym={gym} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  ));
}
