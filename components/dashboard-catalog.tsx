"use client";
import { useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis } from "recharts";
import { Catalog } from "./catalog";
import type { LoadResult, Product } from "../lib/catalog";
import styles from "../app/lab.module.css";
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

function CatalogInsights({ result }: { result?: LoadResult }) {
  const [category, setCategory] = useState("");
  const [metric, setMetric] = useState("products");
  const all = result?.ok ? result.products : [];
  const products = all.filter((p) => !category || p.category === category);
  const groups = new Map<string, { category: string; products: number; stock: number }>();
  for (const product of products) {
    const group = groups.get(product.category) ?? { category: product.category, products: 0, stock: 0 };
    group.products++; group.stock += product.stock; groups.set(product.category, group);
  }
  const bars = [...groups.values()];
  const inventory = products.reduce((sum, p) => sum + p.stock, 0);
  const inventoryValue = products.reduce((sum, p) => sum + p.stock * p.price, 0);
  return <section className={styles.insights} aria-labelledby="insights-heading" aria-busy={!result}>
    <div className={styles.insightsHeading}><div><span className={styles.eyebrow}>OPTIONAL DASHBOARD · RECHARTS</span><h2 id="insights-heading">Catalog insights</h2></div><p>Same components and dataset on both routes.</p></div>
    <div className={styles.insightControls}><div><label htmlFor="insights-category">Insights category</label><select id="insights-category" value={category} disabled={!result?.ok} onChange={(e) => setCategory(e.target.value)}><option value="">All categories</option>{[...new Set(all.map((p) => p.category))].sort().map((c) => <option key={c}>{c}</option>)}</select></div><div><label htmlFor="chart-metric">Category chart metric</label><select id="chart-metric" value={metric} disabled={!result?.ok} onChange={(e) => setMetric(e.target.value)}><option value="products">Product count</option><option value="stock">Units in stock</option></select></div></div>
    {!result ? <p role="status">Insights are waiting for the same catalog data…</p> : !result.ok ? <p>Insights are unavailable because the catalog request failed.</p> : <>
      <dl className={styles.insightStats}><div><dt>Products in view</dt><dd>{products.length}</dd></div><div><dt>Units in stock</dt><dd>{inventory}</dd></div><div><dt>Inventory value</dt><dd>{money.format(inventoryValue)}</dd></div></dl>
      <div className={styles.chartGrid}>
        <figure aria-label="Category distribution chart"><figcaption>{metric === "products" ? "Products" : "Stock"} by category</figcaption><div className={styles.chartCanvas}><ResponsiveContainer width="100%" height="100%" minWidth={0}><BarChart data={bars} margin={{top:12,right:12,bottom:12,left:0}} accessibilityLayer><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="category" tick={{fontSize:12}} interval={0}/><YAxis allowDecimals={false} width={44}/><Tooltip/><Bar dataKey={metric} name={metric === "products" ? "Products" : "Units in stock"} fill="#514abf" isAnimationActive={false}/></BarChart></ResponsiveContainer></div></figure>
        <figure aria-label="Price and stock chart"><figcaption>Price and stock per product</figcaption><div className={styles.chartCanvas}><ResponsiveContainer width="100%" height="100%" minWidth={0}><ScatterChart margin={{top:12,right:16,bottom:12,left:0}} accessibilityLayer><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="price" type="number" name="Price" unit=" $"/><YAxis dataKey="stock" type="number" name="Stock" width={44}/><Tooltip cursor={{strokeDasharray:"3 3"}}/><Scatter name="Products" data={products} fill="#247e73" isAnimationActive={false}/></ScatterChart></ResponsiveContainer></div></figure>
      </div>
      <details className={styles.chartData}><summary>View chart data as a table</summary><ChartData products={products}/></details>
    </>}
    <p className={styles.insightsNote}>These charts use the catalog response already loaded for the table. Filtering is local and animations are disabled.</p>
  </section>;
}

function ChartData({ products }: { products: Product[] }) {
  return <div className={styles.tableScroll} role="region" aria-label="Scrollable chart data" tabIndex={0}><table><caption>Chart data</caption><thead><tr><th scope="col">Product</th><th scope="col">Category</th><th scope="col">Price</th><th scope="col">Stock</th></tr></thead><tbody>{products.map((p) => <tr key={p.id}><th scope="row">{p.title}</th><td>{p.category}</td><td>{money.format(p.price)}</td><td>{p.stock}</td></tr>)}</tbody></table></div>;
}

export function DashboardCatalog({ result }: { result?: LoadResult }) {
  return <><Catalog result={result}/><CatalogInsights result={result}/></>;
}
