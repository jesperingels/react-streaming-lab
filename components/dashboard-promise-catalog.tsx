"use client";
import { use } from "react";
import { DashboardCatalog } from "./dashboard-catalog";
import type { LoadResult } from "../lib/catalog";
export function DashboardPromiseCatalog({ promise }: { promise: Promise<LoadResult> }) {
  return <DashboardCatalog result={use(promise)}/>;
}
