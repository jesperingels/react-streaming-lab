"use client";
import { DashboardCatalog } from "./dashboard-catalog";
import { useEffectProducts } from "../lib/use-effect-products";
import type { Options } from "../lib/options";
// The real dashboard library is an eager dependency of this client entry.
export function DashboardEffectCatalog({ options }: { options: Options }) {
  return <DashboardCatalog result={useEffectProducts(options)}/>;
}
