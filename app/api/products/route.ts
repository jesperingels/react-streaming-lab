import { loadProducts } from "../../../lib/data";
import { parseOptions } from "../../../lib/options";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const options = parseOptions({ delay: query.getAll("delay").length > 1 ? query.getAll("delay") : query.get("delay") ?? undefined, source: query.get("source") ?? undefined });
  const result = await loadProducts(options, request.signal);
  return Response.json(result, { status: result.ok ? 200 : 502, headers: { "Cache-Control": "no-store, max-age=0", "CDN-Cache-Control": "no-store", "Netlify-CDN-Cache-Control": "no-store" } });
}
