# Verification record

Date: 17 December 2026. macOS arm64, Node 26.15.0 locally; hosting is configured for Node 22 LTS. Next.js 16.5.3, React/React DOM 19.3.1. Exact direct versions and npm lockfile are tracked. Versions were checked against npm and the official Next.js security release (16.5.3 is newer than the 16.5.2 security baseline). TypeScript 6.0.3 meets eslint-config-next's <6.1 peer range; ESLint 9.39.5 is retained for plugin compatibility (upstream marks ESLint 9 out of support). npm audit reported zero known vulnerabilities in the app dependency tree, including dev dependencies. Audits are point-in-time checks, not guarantees.

## Local checks

- TypeScript: passed.
- ESLint without fixes, zero warnings: passed.
- Production build: passed; `/`, `/use-effect`, `/streaming` and `/api/products` are dynamic.
- Unit tests: 6 passed, including validation boundaries, malformed/duplicate delay values, search/filter combinations and numeric/text sorting.
- Production browser suite: 12 passed. Desktop Chromium and iPhone 13 viewport emulated in Chromium; loading, success, mocked HTTP failure, no results, search, filters, sorting, full reload, strategy navigation, pagination, settings and absence of page overflow.
- JavaScript-disabled useEffect check: zero upstream requests; server HTML contains the skeleton.
- Visual inspection in the in-app browser: introduction and both catalog routes; desktop and 390px mobile viewport. Table scrolling is contained and keyboard focusable.
- Test mocks are outside production code; no DummyJSON calls are made by the test suite.

## Local HTTP streaming evidence

One production document request to `/streaming?delay=1500&source=fixture`, unthrottled local loopback, identity encoding. One monotonic client clock; no clock mixing. Three received chunks. Fallback marker at 90 ms, actual product row HTML at 1561 ms, response ended at 1562 ms. Both contents arrived in the same response. Cache-Control: `private, no-cache, no-store, max-age=0, must-revalidate`.

These are single-run transport observations that demonstrate incremental delivery, not browser paints, LCP, representative medians or a comparison of strategy performance. No speedup is claimed.

## Public deployment

Public demo: https://react-streaming-lab.netlify.app

Public source: https://github.com/jesperingels/react-streaming-lab

Netlify project was created on the connected personal Free account with public access controls (no password/SSO). OpenNext runtime 5.16.12 generated a real server handler. No static export is used. Git linkage was verified for `jesperingels/react-streaming-lab`, branch `main`, with a read-only deploy key and push webhook. No paid plan or add-on was enabled.

Two full-document production probes from this macOS machine over its ordinary internet connection, no throttling, identity encoding and a browser-like user agent:

| Data source, delay | Fallback HTML | Product row HTML | End | Chunks |
| --- | ---: | ---: | ---: | ---: |
| Original fixtures, 1500 ms | 588 ms | 1968 ms | 1970 ms | 6 |
| DummyJSON, 1500 ms | 483 ms | 2143 ms | 2148 ms | 3 |

Each probe used one response and one client monotonic clock. The shell arrived before the delayed row markup; response buffering until dataset completion was absent. The document Cache-Control was `private,no-cache,no-store,max-age=0,must-revalidate`. Netlify reported function region `cmh` (US East/Ohio). These are single-run streaming observations, not comparative performance measurements, medians, LCP or guarantees about every network/proxy/browser. No cold-start state was controlled.

Public browser inspection confirmed both routes successfully displaying DummyJSON products, the effect skeleton before its API response, full strategy navigation preserving delay/source, mobile search, and the introduction's source/documentation links. Desktop and 390px mobile views were checked. Netlify injects its platform badge on both routes; that extra platform markup is part of the hosted environment and should be recorded in future browser benchmarks.

## Limits

Free API and hosting availability/quotas are not guaranteed. The per-instance eight-request bound is not a distributed limiter. No real-device Safari test or multi-run Lighthouse performance comparison has been conducted. No license was added without the owner's choice.

## Optional dashboard and fetch-start revision

- Added `view=dashboard` on both routes, with the same two Recharts charts, local insights filters, inventory summaries and accessible chart-data table. Light mode remains the default.
- Recharts 3.11.3 and react-is 19.3.1 were checked against the live registry for React compatibility and pinned exactly. The updated application dependency audit reports zero known vulnerabilities.
- Lint, typecheck, unit tests (6) and production build passed. All 28 desktop/mobile browser checks passed, including targeted rechecks after correcting preload-resource accounting and the common loading-state assertion.
- Network checks verify that the chart vendor chunk is absent in light mode and identical in both dashboard routes. Cold isolated local browser contexts received 476341 decoded JavaScript bytes for light mode, 922621 for useEffect dashboard, and 922773 for streaming dashboard. These are uncompressed resource sizes from this production build, not transferred compressed bytes, parse times or a speed comparison; small wrapper differences remain.
- Dashboard charts reuse the existing response. Filters send no further requests. JavaScript-disabled dashboard checks observed zero upstream requests for useEffect and one for server streaming, with the server fetch-start value present in the initial document.
- Fetch-start clocks are explicitly labelled: browser navigation to browser app-API fetch, versus server loader entry to upstream fetch/fixture wait. They are not aligned clocks and must not be subtracted. Server timing excludes routing, pre-loader cold-start/module initialization and browser network time. Catalog readiness remains a common browser measurement including hydration.
- Separate HTTP probes continue to check fallback-before-row streaming. The dashboard adds no deliberate startup timer or busy loop and does not guarantee a larger measured advantage.
