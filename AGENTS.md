<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Tracking issues

Some GitHub issues hold long-lived state that outlives any single PR. Read the relevant ones before related work, and update them as part of that work:

| Issue | Tracks | Update when |
|---|---|---|
| #76 | Gym data follow-ups: weak evidence a gym is open, unverified details | A PR leaves something unconfirmed, or settles an item. |
| #77 | Closed and replaced gyms, which shouldn't be re-added | A gym turns out to be closed or renamed. Remove it from the data in the same PR. |
| #78 | Announced gyms that aren't open yet | One is announced, opens (add it to the data and tick it off), or falls through. |
| #82, #83, #85 | Data tooling: verification fields, geocoding, duplicate checks | The work lands. Then revise any guidance in this file that it changes. |

When one of these issues closes, remove its row.

## Pull requests

After opening or pushing to a PR, wait for its checks to finish (a few minutes), then read Copilot's review and the Visual workflow's comment, if there is one. Fix what they find, or reply saying why not.

## Code style

- One export per module, named after its file: `gymSlug.ts` exports `gymSlug`, and `companies/movement.ts` exports `movement`. A new helper, constant or record gets its own file, rather than joining an existing module. A type exported alongside is the only allowance, besides what Next asks of route files (`metadata`, `generateStaticParams`). `dataModel.ts`, which holds the data types, and older modules that export several things, such as `gymFilter.ts`, aren't a pattern to follow (#176 tracks splitting them).

## UI components

- Component libraries (React Aria) are imported only in `src/app/ui/`. Each component we use gets a wrapper there, with props in our own terms, styled by a CSS module using the site's variables. Pages, views and logic import the wrapper, never the library. `no-restricted-imports` in `.oxlintrc.json` enforces this, so add any new library to it.
- Wrappers are tested through their behaviour in a real browser: `*.browser.test.tsx`, with Vitest Browser Mode and `vitest-browser-react` (see `vitest.config.mts`).
- Wrappers and other sizeable presentational components (props in, no data, routes or business logic) get a visual gallery too: `*.visual.test.tsx`, with variants side by side in a `Gallery` and each state reached by interacting in its own `Stage` (`src/visual/`). `npm run test:visual` saves them as PNGs in `.visual/`. Screenshots are never committed: the Visual workflow renders a PR and its base, and when they differ, comments on the PR and labels it `visual changes`. A difference doesn't fail the check.

## Adding gyms

- Check #77 and #78 first.
- Include commercial or nonprofit gyms open to the public, with evidence that they've been open within about the last year. Leave out rec centers, colleges, YMCAs, Life Time, outfitters and kids' venues.
- List only the amenities a source names, and set `website` only when a source shows it. Note anything inferred in #76.
- Each gym is one file in a `src/app/data/*-gyms/` folder, listed in that folder's `index.ts`. A new folder is added to `src/app/getData.ts`. `getData.test.ts` fails if a gym file is left out.
- A gym in a chain sets `parent` to its company in `src/app/data/companies/`. A company's `website` is the chain's own home, and follows the same rule as a gym's. `gymChains.test.ts` fails if a company has no gyms.
- A new region (state, province) needs an entry under its country in `src/app/regions.ts` (alphabetical by name) and a bounding box in `src/app/regions.test.ts`. Codes are ISO 3166: `address.country` is the country's 3166-1 alpha-2 code (`US`, `CA`) and `address.region` its 3166-2 code without the prefix (`NY`, `BC`).
