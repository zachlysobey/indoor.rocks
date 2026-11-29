# indoor.rocks (<http://indoor.rocks>)

A guide to indoor rock climbing gyms, live at <https://indoor.rocks>. Every push to `main` deploys it ([`deploy.yml`](./.github/workflows/deploy.yml)).

The site is statically built with Next.js and deployed using GitHub Actions.

## Getting Started

Install NodeJS:

```bash
nvm use
```

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Testing

Tests use [Vitest](https://vitest.dev/) and live next to the code they cover. `*.test.ts(x)` run in Node; `*.browser.test.tsx` run in headless Chromium ([Browser Mode](https://vitest.dev/guide/browser/)), which needs installing once:

```bash
npx playwright install chromium-headless-shell
npm test            # run once
npm run test:watch  # re-run on change
```

## Contributing

Reach out to me if you wanna help! I'd be thrilled to have folks to pair with and am open to suggestions and contributions.

## Development Log

Check out the [Dev Log](./DEVLOG.md) for the story behind the bigger changes, and the commits for everything else.
