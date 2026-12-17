export const DEFAULT_DELAY = 1500;
export type Source = "dummyjson" | "fixture";
export type Options = { delay: number; source: Source };
export type Search = Record<string, string | string[] | undefined>;
export function parseDelay(value: string | string[] | undefined): number {
  if (typeof value !== "string" || !/^-?\d+$/.test(value)) return DEFAULT_DELAY;
  const number = Number(value);
  if (!Number.isSafeInteger(number)) return DEFAULT_DELAY;
  return Math.min(5000, Math.max(0, number));
}
export function parseOptions(search: Search): Options {
  return { delay: parseDelay(search.delay), source: search.source === "fixture" ? "fixture" : "dummyjson" };
}
export function queryString(options: Options): string {
  return new URLSearchParams({ delay: String(options.delay), source: options.source }).toString();
}
