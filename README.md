# React Streaming Lab

An independent educational experiment comparing initial fetching in a mounted React client component with server fetching and real Suspense HTTP response streaming. All code is original. The optional fixtures are fictional. No client project, private data, visual identity or previous performance results are used.

## Run locally

Use Node 22 LTS (see `.nvmrc`) and npm. Direct dependencies use exact versions and `package-lock.json` is committed.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For a production comparison use `npm run build` then `npm start`, not the development server. React Strict Mode may replay effects in development; production does not run that development-only check.

## Routes and settings

- `/`: explanation, settings, documentation and source links.
- `/use-effect?delay=1500&source=dummyjson`: SSR shell and skeleton; fetch begins in `useEffect` after browser mount.
- `/streaming?delay=1500&source=dummyjson`: the page starts the fetch, passes the promise to a client component, and `use(promise)` reads it beneath Suspense. The page never awaits the dataset above that boundary.
- `/api/products`: read-only GET endpoint for the effect variant. Other methods are not supported.
- `source=fixture`: explicitly selected original fictional data, with a server-side wait of the same requested duration. This mode is prominently labelled. It is never a fallback for a failed API request.

`delay` defaults to 1500 ms. Integer values are clamped to 0–5000; missing, repeated, non-integer or unsafe values use the default. The normalized value is displayed. Home, tabs and reload controls use native anchors and GET forms for full document navigation without Next.js route prefetching.

Both routes use `loadProducts()` and the identical `Catalog` component. Both load at most 20 products and then search, filter, sort and paginate locally (eight products per page). The effect route adds a browser-to-app round trip. Streaming changes when work begins and how content is delivered; it does not speed up the upstream API itself.

## Optional dashboard

Select **Dashboard with charts** on the setup page or **Dashboard** on either demo route. The URL adds `view=dashboard`; links, strategy changes and full reloads preserve source, delay and view. Missing, invalid or repeated view values select the light catalog.

The dashboard adds two real Recharts charts (category distribution and price versus stock), inventory summaries, local insight-category filtering, a product-count/stock selector and a readable chart-data table. It uses the same bounded catalog response, not additional data requests. Chart animations are disabled. The same `DashboardCatalog` and Recharts components are used by both strategies. The dashboard client entry is loaded on demand, with an eager chart-library dependency inside that entry. A client-side code split keeps the chart vendor chunk out of the light mode; tests verify its actual network delivery in both modes. The effect variant cannot mount until its actual dashboard client entry and dependencies are available; the streaming page starts its shared server load before returning Suspense. This is normal module loading, not an inserted timer, busy loop or mock mount delay. The light catalog retains its own small client entry.

Recharts and its React-compatible `react-is` peer use exact versions. Their browser cost is part of this explicitly optional functionality. Cold JavaScript caches, device CPU, connection quality and server conditions affect the outcome. A warm fast laptop may still show little difference. Use identical throttling and alternate strategy order; no speedup is guaranteed. Insight filtering and catalog filtering are intentionally independent.

## Fetch start measurements

Both views display a separate **Fetch initiation** panel before the catalog. This is a start timestamp, not a load duration: a value such as 0.4 ms means the server began loading almost immediately. The configured data wait happens afterwards. The **Catalog ready · total elapsed time** panel includes that wait.

- **useEffect — browser clock:** `navigation-to-fetch-start` measures from document time origin to a `catalog-fetch-start` mark immediately before `fetch('/api/products…')`. It describes the first browser-to-app request attempt, not the later upstream fetch. The panel subscribes with a buffered PerformanceObserver and the console also logs this entry. JavaScript-disabled pages remain at “Waiting for browser mount…”.
- **Streaming — server clock:** the request loader records a local monotonic timestamp when its function is entered. The shared data loader calls a synchronous observer immediately before the upstream fetch (or the explicit fixture wait). The elapsed duration is serialized into the shell without awaiting the data. A busy request rejected before loading shows “Not started”. This clock excludes routing, module initialization, server cold-start work before load entry, CDN and client network time.

**These origins are different. Do not subtract these two displayed values to calculate a speedup or plot them on an aligned timeline.** No server/browser timestamps are mixed. The common browser `Catalog ready` metric below remains suitable for comparisons under the documented conditions, while still including hydration and effect scheduling rather than measuring first paint or isolated API duration. In fixture mode the server event marks simulated data loading, not a fictional outbound HTTP fetch.

The HTTP streaming probe still verifies shell-before-row delivery independently of hydration, including in dashboard mode:

```sh
npm run verify:stream -- 'http://localhost:3000/streaming?delay=1500&source=fixture&view=dashboard'
```

## Data, limits and failure handling

[DummyJSON documentation](https://dummyjson.com/docs) documents delay from 0 to 5000 ms. The bounded endpoint is `https://dummyjson.com/products?limit=20&select=title,category,price,stock&delay=1500`. It was checked with an actual HTTP request before implementation (200, 1.679 seconds including network with 1500 ms simulated latency). That is endpoint validation, not a performance comparison.

Responses are checked for HTTP errors and product shape. The shared server request has a 10-second timeout, no automatic retries and `cache: no-store`. The browser request has a 12-second timeout and is aborted on cleanup; API handling receives its abort signal. Both routes are `force-dynamic`; API responses explicitly disable browser and CDN caching. Next.js supplies private/no-store caching for dynamic document responses; the streaming probe records the actual deployed header.

Each server instance admits at most eight simultaneous data requests. This is a small per-instance concurrency bound, **not** a global rate limiter across serverless instances. The demo has no polling, automatic repeated requests, server actions, API keys, analytics, fonts or external images. Hosting quotas remain the ultimate bound; a public demo can exhaust a free allowance. Do not run load tests against DummyJSON. Cancelling a streaming navigation does not guarantee immediate cancellation of its upstream work; the timeout remains in force.

The free public API has no uptime guarantee, and its content can change. Failures are shown explicitly. A streaming failure may arrive inside an already-started HTTP 200 document; inspect the visible error state as well as status codes. The API route returns 502 on data failure.

## Verification

```sh
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:e2e
# Start the production server separately:
npm start
npm run verify:stream -- 'http://localhost:3000/streaming?delay=1500&source=fixture'
```

Unit tests cover delay normalization, search, category combinations, numeric/text sorting and response validation. Browser tests run on desktop Chromium and an iPhone-sized Chromium viewport against the production build. A separate local mock server and a test-process-only fetch preload replace DummyJSON. Tests cover visible loading, success, failure, empty results, sorting, filtering, reload, settings, pagination, strategy navigation, page overflow and the absence of an effect fetch with JavaScript disabled. No public API is used by this suite. Mobile emulation is not a real iPhone/Safari test.

`verify-stream.mjs` performs one full document request and records times using one monotonic client clock. It requires the fallback and actual product-row HTML to arrive at least 500 ms apart in the **same response**. It inspects row markup rather than only serialized data or a `Transfer-Encoding` header. Use delay >=1000 ms. It detects buffering instead of assuming platform support proves delivery. These are HTTP arrival times, not browser paint times or LCP. The fixture mode's server wait is a data source simulation; React/Next.js perform the actual HTTP streaming.

See `VERIFICATION.md` for checks and observations from this delivery.

## Catalog readiness metric

Both routes show a **Catalog ready** panel above the table controls. It displays the measured time in milliseconds, “Measuring…” while waiting, and “Unavailable” when data loading fails. A buffered `PerformanceObserver` reads the existing measurement, so the UI and console use the same value. Only this small panel updates after the measurement is recorded; rendering the number does not extend the recorded duration or rerender the table.

On each full page load, both strategies log one `[React Streaming Lab] catalog ready` message after the successful catalog has committed and its client effect runs. The object contains `strategy`, `productCount` and `durationMs`.

This uses the browser Performance API: a `catalog-ready` mark and a `navigation-to-catalog-ready` measure from timestamp zero (the current document's time origin) to that mark. It includes navigation, network, JavaScript, hydration and React scheduling. It is not the isolated API duration, LCP, or a paint measurement. Streamed rows can be visible before hydration and before this metric is recorded. No server and browser clocks are mixed. See [Performance.measure](https://developer.mozilla.org/en-US/docs/Web/API/Performance/measure) and [React effect timing](https://react.dev/reference/react/useEffect).

Search, filtering, sorting and pagination do not log again; failures do not produce a success metric. A full reload starts a new document and records a fresh measurement. The guard also prevents duplicate logging during development Strict Mode effect replays. Recording the measurement adds no state updates, timers or requests. Displaying it adds one isolated panel update after the entry is recorded. Use full document navigations as provided by the demo; a history/BFCache restore reuses the original document's measurement.

Open DevTools Console (enable Info messages) and reload either route. You can also inspect the full-precision entry in the Performance panel's User Timing track or with:

```js
performance.getEntriesByName("navigation-to-catalog-ready", "measure")
```

## Reproducible measurement protocol

1. Use production builds, full document navigations and the same source/delay for each pair.
2. Use a fresh browser context or clear caches; disable cache in DevTools. Apply identical CPU/network throttling. Record browser/OS versions and settings.
3. Note cold versus warm function instances, server region, geography, CDN and connection reuse. Alternate strategy order. Avoid parallel runs.
4. Observe first shell paint, product visibility and LCP as separate events. In useEffect look for `/api/products` after mount; in streaming inspect early HTML followed by product HTML on the document response.
5. Collect multiple runs for each strategy, publish raw results plus median and spread. No speedup claim is built into this project. A small or reversed difference is a valid result.
6. Use Lighthouse for lab metrics and explain that these are not real-user field data. Its LCP candidate may be a heading rather than the table. Do not label table readiness as LCP or mix server/browser timestamps.
7. Use clean demo-only browser tabs. Exclude personal account information from screenshots and traces.

## Hosting

Netlify project: `react-streaming-lab`, personal team `jesperingels`. Production must use `npm run build`, `.next`, Node 22 and Netlify's automatically maintained OpenNext adapter (explicitly enabled in `netlify.toml` for upload and CLI builds); no dev server or static export. [Official support](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/) includes App Router, React Server Components and response streaming. Platform support is not proof of unbuffered delivery, so run the deployed streaming probe too.

The [current Free plan](https://www.netlify.com/pricing/) has a 300-credit monthly limit; usage and limits may change. The connected personal account reported Free (an older account may retain legacy limits). No paid plan, paid add-on, custom domain or automatic top-up is required or authorized. Check the actual account's allowance before public promotion. Only this newly created site is changed.

Git-connected deployment tracks this new repository's `main` branch through a read-only deploy key and GitHub push webhook. Native anchors require no redirects. Set `NEXT_PUBLIC_SOURCE_URL` to the public repository URL if changing the source link; it is a public value, never a secret.

## Blog usage and limitations

Link to the home page to explain the setup, then link both routes with identical query settings. For a reproducible illustration choose `source=fixture`; for the live external-API example use `source=dummyjson`. Readers can inspect both loading paths and the source. Publish new browser measurements only after recording the conditions and repeated runs. This demo makes no predetermined performance claim.

No license has been selected or added. Public availability alone does not grant a general reuse license; the owner can choose one separately.
