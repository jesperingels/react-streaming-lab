"use client";
import { useEffect, useState } from "react";
import type { LoadResult } from "./catalog";
import { queryString, type Options } from "./options";

export function useEffectProducts(options: Options): LoadResult | undefined {
  const [result, setResult] = useState<LoadResult>();
  const query = queryString(options);
  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(new DOMException("Timed out", "TimeoutError")), 12000);
    async function fetchCatalog() {
      try {
        if (!performance.getEntriesByName("navigation-to-fetch-start", "measure").length) {
          performance.mark("catalog-fetch-start");
          const start = performance.measure("navigation-to-fetch-start", { start: 0, end: "catalog-fetch-start" });
          console.info("[React Streaming Lab] fetch start", { strategy: "use-effect", clock: "browser navigation", durationMs: start.duration });
        }
        const response = await fetch(`/api/products?${query}`, { cache: "no-store", signal: controller.signal });
        if (!response.ok) throw new Error("Catalog request failed");
        const body: LoadResult = await response.json();
        if (!controller.signal.aborted) setResult(body);
      } catch {
        if (!controller.signal.aborted || controller.signal.reason?.name === "TimeoutError") setResult({ ok: false, error: "The catalog request failed or timed out. Please try again." });
      } finally { window.clearTimeout(timer); }
    }
    void fetchCatalog();
    return () => { controller.abort(); window.clearTimeout(timer); };
  }, [query]);
  return result;
}
