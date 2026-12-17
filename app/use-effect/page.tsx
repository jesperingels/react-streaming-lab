import { EffectCatalog } from "../../components/effect-catalog";
import { DemoShell } from "../../components/demo-shell";
import { parseOptions, type Search } from "../../lib/options";
export const dynamic = "force-dynamic";
export default async function EffectPage({ searchParams }: { searchParams: Promise<Search> }) {
  const options = parseOptions(await searchParams);
  return <DemoShell strategy="use-effect" options={options}><EffectCatalog options={options}/></DemoShell>;
}
