"use client";
import { useEffect, useState } from "react";
import { CatalogTiming } from "./catalog-timing";
import { selectProducts, type LoadResult, type SortKey } from "../lib/catalog";
import styles from "../app/lab.module.css";
const columns: { key: SortKey; label: string }[] = [{key:"title",label:"Product"},{key:"category",label:"Category"},{key:"price",label:"Price"},{key:"stock",label:"Stock"}];
const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
export function Catalog({ result }: { result?: LoadResult }) {
  useEffect(function logCatalogReady() {
    // One initial measurement per document, including Strict Mode effect replays.
    if (!result?.ok || performance.getEntriesByName("navigation-to-catalog-ready", "measure").length) return;
    const detail = { strategy: window.location.pathname.slice(1), productCount: result.products.length };
    performance.mark("catalog-ready");
    const measure = performance.measure("navigation-to-catalog-ready", {
      start: 0,
      end: "catalog-ready",
      detail,
    });
    console.info("[React Streaming Lab] catalog ready", {
      ...detail,
      durationMs: Math.round(measure.duration * 10) / 10,
    });
  }, [result]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<SortKey>("title");
  const [descending, setDescending] = useState(false);
  const [page, setPage] = useState(1);
  const products = result?.ok ? result.products : [];
  const filtered = selectProducts(products, search, category, sort, descending);
  const pages = Math.max(1, Math.ceil(filtered.length / 8));
  const currentPage = Math.min(page, pages);
  const visible = filtered.slice((currentPage - 1) * 8, currentPage * 8);
  const loading = !result;
  function changeSort(key: SortKey) {
    setDescending(key === sort ? !descending : false); setSort(key); setPage(1);
  }
  return <section className={styles.catalog} aria-labelledby="catalog-heading" aria-busy={loading}>
    <div className={styles.catalogTitle}><div><span className={styles.eyebrow}>THE SHARED INTERFACE</span><h2 id="catalog-heading">Product catalog</h2></div><span className={styles.count}>{loading ? "Waiting for data" : result.ok ? `${products.length} products` : "Request failed"}</span></div>
    <CatalogTiming failed={result?.ok === false}/>
    <div className={styles.toolbar}><div className={styles.searchField}><label htmlFor="search">Search products</label><input id="search" type="search" placeholder="Find something good…" value={search} disabled={loading || !result?.ok} onChange={(e) => { setSearch(e.target.value); setPage(1); }}/></div><div><label htmlFor="category">Category</label><select id="category" value={category} disabled={loading || !result?.ok} onChange={(e) => { setCategory(e.target.value); setPage(1); }}><option value="">All categories</option>{[...new Set(products.map((p) => p.category))].sort().map((c) => <option key={c}>{c}</option>)}</select></div></div>
    {result && !result.ok ? <div role="alert" className={styles.error}><h3>We couldn’t load the catalog</h3><p>{result.error}</p><p>No data source was substituted. Use “Reload this demo” to retry.</p></div> : <>
    {loading && <p role="status" className={styles.loadingStatus}>Loading catalog… The shell is ready; the data is on its way.</p>}
    <div className={styles.tableScroll} role="region" aria-label="Scrollable product table" tabIndex={0}><table><caption className={styles.srOnly}>Products. Select a column heading to change sorting.</caption><thead><tr>{columns.map((column) => <th scope="col" key={column.key} aria-sort={sort === column.key ? descending ? "descending" : "ascending" : "none"}><button disabled={loading} onClick={() => changeSort(column.key)}>{column.label}<span aria-hidden="true">{sort === column.key ? descending ? " ↓" : " ↑" : " ↕"}</span></button></th>)}</tr></thead><tbody>{loading ? Array.from({length:8},(_,i) => <tr key={i} aria-hidden="true"><td><span className={styles.skeleton}/></td><td><span className={styles.skeleton}/></td><td><span className={styles.skeleton}/></td><td><span className={styles.skeleton}/></td></tr>) : visible.map((p) => <tr key={p.id}><th scope="row">{p.title}</th><td><span className={styles.category}>{p.category}</span></td><td>{currency.format(p.price)}</td><td><span className={p.stock === 0 ? styles.soldOut : styles.stock}>{p.stock === 0 ? "Out of stock" : `${p.stock} available`}</span></td></tr>)}</tbody></table></div>
    {!loading && !filtered.length && <p className={styles.empty} role="status">No products match. Try another search or category.</p>}
    <div className={styles.pagination}><span role="status">{loading ? "Fetching 20 products" : `${filtered.length} results · Page ${currentPage} of ${pages}`}</span><div><button disabled={loading || currentPage === 1} onClick={() => setPage(currentPage - 1)}>Previous</button><button disabled={loading || currentPage >= pages} onClick={() => setPage(currentPage + 1)}>Next</button></div></div></>}
    <p className={styles.catalogNote}>Search, filters, sorting and pagination run locally on the same small dataset.</p>
  </section>;
}
