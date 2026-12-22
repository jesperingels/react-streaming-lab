"use client";
import { useEffect, useState } from "react";
import type { Source } from "../lib/options";
import styles from "../app/lab.module.css";

export function FetchStartTiming({ strategy, source, serverFetchStartMs, delayMs }: {
  strategy: "use-effect" | "streaming"; source: Source; serverFetchStartMs?: number; delayMs: number;
}) {
  const [browserStart, setBrowserStart] = useState<number | null>(null);
  useEffect(function observeFetchStart() {
    if (strategy !== "use-effect") return;
    const observer = new PerformanceObserver(function showFetchStart(entries) {
      const entry = entries.getEntriesByName("navigation-to-fetch-start", "measure")[0];
      if (!entry) return;
      setBrowserStart(entry.duration);
      observer.disconnect();
    });
    observer.observe({ type: "measure", buffered: true });
    return () => observer.disconnect();
  }, [strategy]);
  const server = strategy === "streaming";
  const start = server ? serverFetchStartMs : browserStart;
  return <aside className={styles.fetchTiming} aria-label="Fetch start measurement">
    <div className={styles.timingSummary}><strong>Fetch initiation · {server ? "server clock" : "browser clock"}</strong>
      <output aria-label="Fetch start">{start == null ? server ? "Not started" : "Waiting for browser mount…" : `${start.toFixed(1)} ms after ${server ? "server load entry" : "navigation"}`}</output>
    </div>
    <p><strong>This is the start time, not the load duration.</strong> The {delayMs} ms simulated data wait happens after this event. See “Catalog ready” below for the total elapsed time.</p>
    <p>{server ? `Recorded immediately before ${source === "fixture" ? "the simulated fixture wait" : "the upstream request"}. Server load entry excludes routing, cold-start and browser network time. This is a different clock origin from browser navigation.` : "Recorded immediately before the browser requests this app’s API, after the catalog component mounts. The upstream request starts later, inside the API handler."}</p>
  </aside>;
}
