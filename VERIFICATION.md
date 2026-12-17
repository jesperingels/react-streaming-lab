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

Netlify project was created on the connected personal Free account with public access controls (no password/SSO). Production deployment and its streaming checks are being finalized; this section will be updated only with observed results.

## Limits

Free API and hosting availability/quotas are not guaranteed. The per-instance eight-request bound is not a distributed limiter. No real-device Safari test or multi-run Lighthouse performance comparison has been conducted. No license was added without the owner's choice.
