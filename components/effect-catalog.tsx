"use client";
import { Catalog } from "./catalog";
import { useEffectProducts } from "../lib/use-effect-products";
import type { Options } from "../lib/options";
export function EffectCatalog({ options }: { options: Options }) {
  return <Catalog result={useEffectProducts(options)}/>;
}
