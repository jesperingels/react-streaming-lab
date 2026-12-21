"use client";
import dynamic from "next/dynamic";
import { Catalog } from "./catalog";
import { EffectCatalog } from "./effect-catalog";
import { PromiseCatalog } from "./promise-catalog";
import type { Options, View } from "../lib/options";
import type { LoadResult } from "../lib/catalog";

function CatalogLoading() {
  return <Catalog/>;
}

// A client-side split keeps the real chart library out of the default catalog.
// Both strategies use the same dashboard implementation and vendor chunk.
const DashboardEffect = dynamic(() => import("./dashboard-effect-catalog").then((module) => module.DashboardEffectCatalog), { loading: CatalogLoading });
const DashboardPromise = dynamic(() => import("./dashboard-promise-catalog").then((module) => module.DashboardPromiseCatalog), { loading: CatalogLoading });
const DashboardFallback = dynamic(() => import("./dashboard-catalog").then((module) => module.DashboardCatalog), { loading: CatalogLoading });

export function EffectCatalogView({ options }: { options: Options }) {
  return options.view === "dashboard" ? <DashboardEffect options={options}/> : <EffectCatalog options={options}/>;
}
export function StreamingCatalogView({ promise, view }: { promise: Promise<LoadResult>; view: View }) {
  return view === "dashboard" ? <DashboardPromise promise={promise}/> : <PromiseCatalog promise={promise}/>;
}
export function CatalogFallback({ view }: { view: View }) {
  return view === "dashboard" ? <DashboardFallback/> : <Catalog/>;
}
