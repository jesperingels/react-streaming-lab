import { Suspense } from "react";
import { StreamingCatalogView, CatalogFallback } from "../../components/catalog-views";
import { DemoShell } from "../../components/demo-shell";
import { type Search } from "../../lib/options";
import { startStreamingCatalog } from "../../lib/data";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export default async function StreamingPage({ searchParams }: { searchParams: Promise<Search> }) {
  // Await only request setup, never the nested product promise.
  const { options, promise, serverFetchStartMs } = await startStreamingCatalog(searchParams);
  return <DemoShell strategy="streaming" options={options} serverFetchStartMs={serverFetchStartMs}><Suspense fallback={<CatalogFallback view={options.view}/>}><StreamingCatalogView promise={promise} view={options.view}/></Suspense></DemoShell>;
}
