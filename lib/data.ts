import "server-only";
import { setTimeout as wait } from "node:timers/promises";
import { parseOptions, type Options, type Search } from "./options";
import { validateProducts, type LoadResult } from "./catalog";
import { fixtureProducts } from "./fixtures";
let activeRequests = 0;
export async function loadProducts(options: Options, signal?: AbortSignal, onFetchStart?: () => void): Promise<LoadResult> {
  if (activeRequests >= 8) return { ok: false, error: "The demo is busy. Please try again in a moment." };
  activeRequests++;
  const timeout = AbortSignal.timeout(10000);
  const combined = signal ? AbortSignal.any([signal, timeout]) : timeout;
  try {
    if (options.source === "fixture") {
      onFetchStart?.();
      await wait(options.delay, undefined, { signal: combined });
      return { ok: true, products: fixtureProducts };
    }
    const url = new URL("https://dummyjson.com/products");
    url.search = new URLSearchParams({ limit: "20", select: "title,category,price,stock", delay: String(options.delay) }).toString();
    onFetchStart?.();
    const response = await fetch(url, { cache: "no-store", signal: combined });
    if (!response.ok) return { ok: false, error: "The public catalog service returned an error. Please try again." };
    return { ok: true, products: validateProducts(await response.json()) };
  } catch {
    return { ok: false, error: timeout.aborted ? "The catalog request timed out after 10 seconds. Please try again." : "The catalog could not be loaded. Check your connection or try again." };
  } finally { activeRequests--; }
}

// Request orchestration stays outside React render. The nested promise remains pending.
export async function startStreamingCatalog(searchParams: Promise<Search>) {
  const loadEntry = performance.now();
  const options = parseOptions(await searchParams);
  let serverFetchStartMs: number | undefined;
  const promise = loadProducts(options, undefined, function recordFetchStart() {
    serverFetchStartMs = performance.now() - loadEntry;
  });
  return { options, promise, serverFetchStartMs };
}
