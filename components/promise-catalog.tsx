"use client";
import { use } from "react";
import { Catalog } from "./catalog";
import type { LoadResult } from "../lib/catalog";
export function PromiseCatalog({ promise }: { promise: Promise<LoadResult> }) {
  return <Catalog result={use(promise)}/>;
}
