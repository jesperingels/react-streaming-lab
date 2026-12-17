import { Suspense } from "react";
import { PromiseCatalog } from "../../components/promise-catalog";
import { Catalog } from "../../components/catalog";
import { DemoShell } from "../../components/demo-shell";
import { parseOptions, type Search } from "../../lib/options";
import { loadProducts } from "../../lib/data";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export default async function StreamingPage({ searchParams }: { searchParams: Promise<Search> }) {
  const options = parseOptions(await searchParams);
  // Start, do not await: the pending promise is read beneath Suspense.
  const promise = loadProducts(options);
  return <DemoShell strategy="streaming" options={options}><Suspense fallback={<Catalog/>}><PromiseCatalog promise={promise}/></Suspense></DemoShell>;
}
