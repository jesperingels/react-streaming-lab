"use client";
import { useEffect, useState } from "react";
import { Catalog } from "./catalog";
import type { LoadResult } from "../lib/catalog";
import { queryString, type Options } from "../lib/options";
export function EffectCatalog({ options }: { options: Options }) {
  const [result, setResult] = useState<LoadResult>();
  const query = queryString(options);
  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(new DOMException("Timed out", "TimeoutError")), 12000);
    async function fetchCatalog() {
      try {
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
  return <Catalog result={result}/>;
}
