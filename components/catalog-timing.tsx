"use client";
import { useEffect, useState } from "react";
import styles from "../app/lab.module.css";

export function CatalogTiming({ failed }: { failed: boolean }) {
  const [duration, setDuration] = useState<number | null>(null);

  useEffect(function observeCatalogReady() {
    if (failed) return;
    const observer = new PerformanceObserver(function showMeasurement(entries) {
      const measure = entries.getEntriesByName("navigation-to-catalog-ready", "measure")[0];
      if (!measure) return;
      setDuration(measure.duration);
      observer.disconnect();
    });
    // Read the same entry as the console, even if it was recorded before subscribing.
    observer.observe({ type: "measure", buffered: true });
    return () => observer.disconnect();
  }, [failed]);

  return <aside className={styles.timing} aria-label="Catalog readiness measurement">
    <div className={styles.timingSummary}>
      <strong>Catalog ready · total elapsed time</strong>
      <output aria-label="Time to catalog ready">{failed ? "Unavailable" : duration === null ? "Measuring…" : `${duration.toFixed(1)} ms`}</output>
    </div>
    <p>From navigation start to the hydrated catalog, including the simulated data wait, network, JavaScript and React processing. This is not API-only time or LCP.</p>
  </aside>;
}
