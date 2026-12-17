export type Product = { id: number; title: string; category: string; price: number; stock: number };
export type LoadResult = { ok: true; products: Product[] } | { ok: false; error: string };
export type SortKey = "title" | "category" | "price" | "stock";
export function selectProducts(products: Product[], search: string, category: string, sort: SortKey, descending: boolean): Product[] {
  const query = search.trim().toLowerCase();
  return products.filter((p) => p.title.toLowerCase().includes(query) && (!category || p.category === category))
    .sort((a, b) => {
      const left = a[sort], right = b[sort];
      const comparison = typeof left === "number" && typeof right === "number" ? left - right : String(left).localeCompare(String(right), "en");
      return (comparison || a.id - b.id) * (descending ? -1 : 1);
    });
}
export function validateProducts(value: unknown): Product[] {
  if (!value || typeof value !== "object" || !("products" in value) || !Array.isArray(value.products) || value.products.length > 20) throw new Error("Invalid catalog response");
  return value.products.map((item: unknown) => {
    if (!item || typeof item !== "object") throw new Error("Invalid product");
    const p = item as Record<string, unknown>;
    if (!Number.isInteger(p.id) || typeof p.title !== "string" || typeof p.category !== "string" || typeof p.price !== "number" || !Number.isFinite(p.price) || p.price < 0 || !Number.isInteger(p.stock) || (p.stock as number) < 0) throw new Error("Invalid product");
    return { id: p.id as number, title: p.title, category: p.category, price: p.price, stock: p.stock as number };
  });
}
