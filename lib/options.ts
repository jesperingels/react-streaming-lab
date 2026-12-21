export const DEFAULT_DELAY = 1500;
export type Source = "dummyjson" | "fixture";
export type View = "catalog" | "dashboard";
export type Options = { delay: number; source: Source; view: View };
export type Search = Record<string, string | string[] | undefined>;
export function parseDelay(value: string | string[] | undefined): number {
  if (typeof value !== "string" || !/^-?\d+$/.test(value)) return DEFAULT_DELAY;
  const number = Number(value);
  if (!Number.isSafeInteger(number)) return DEFAULT_DELAY;
  return Math.min(5000, Math.max(0, number));
}
export function parseOptions(search: Search): Options {
  return { delay: parseDelay(search.delay), source: search.source === "fixture" ? "fixture" : "dummyjson", view: search.view === "dashboard" ? "dashboard" : "catalog" };
}
export function queryString(options: Options): string {
  const query = new URLSearchParams({ delay: String(options.delay), source: options.source });
  if (options.view === "dashboard") query.set("view", "dashboard");
  return query.toString();
}
