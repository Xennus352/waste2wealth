"use client";

import ProductCard from "@/components/pages/ProductCard";
import InfiniteLoader from "@/components/pages/InfiniteLoader";
import { useInfiniteRecords } from "@/lib/hooks/use-infinite-records";
import { useDeferredValue, useRef, useState } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Coins, Layers3, Plus, Search, ShoppingBag, Filter, X } from "lucide-react";
import Link from "next/link";
import { usePreferences } from "@/context/PreferencesContext";
import { useAuth } from "@/context/AuthContext";

interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  quality: number;
  photo?: string;
  tags: string[];
  updated_at: string;
  is_demo?: boolean;
}

export default function Market() {
  const { t } = usePreferences();
  const user = useAuth();
  const [query, setQuery] = useState("");
  const [material, setMaterial] = useState("");
  const [sort, setSort] = useState("latest");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const shelfRef = useRef<HTMLDivElement | null>(null);

  const scrollShelf = (direction: 1 | -1) => {
    const shelf = shelfRef.current;
    if (!shelf) return;
    shelf.scrollBy({ left: direction * shelf.clientWidth * 0.8, behavior: "smooth" });
  };

  const deferredQuery = useDeferredValue(query.trim());
  const params = new URLSearchParams({ q: deferredQuery, material, sort });
  const { records, loading, error, hasMore, loadMore, reload } = useInfiniteRecords<Product>(`/api/get-product?${params}`);

  const activeFilters = (material ? 1 : 0);

  const clearFilters = () => {
    setQuery("");
    setMaterial("");
    setSort("latest");
  };

  return (
    <div className="page-container">
      {/* Page Header */}
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            <ShoppingBag className="w-5 h-5" aria-hidden="true" />
            {t("Marketplace")}
          </div>
          <h1>{t("Give good things a second life.")}</h1>
          <p>{t("Find recycled materials and community-made products. Pay with the points you earn.")}</p>
        </div>
        <Link href="/profile?tab=sell" className="btn btn-primary">
          <Plus className="w-4 h-4" aria-hidden="true" />
          {t("Sell a product")}
        </Link>
      </div>

      <p className="preview-note text-sm text-ink-subtle text-center max-w-2xl mx-auto mb-8">
        {t("Some accounts and activity are generated previews with reference photos.")}
      </p>

      {/* Points Banner */}
      <div className="card card-elevated mb-8" style={{ background: "linear-gradient(135deg, var(--accent-light) 0%, var(--brand-100) 100%)" }}>
        <div className="p-6 lg:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-accent/10 rounded-xl flex items-center justify-center">
              <Coins className="w-7 h-7 text-accent" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-ink">{t("Your points")}</h2>
              <p className="text-sm text-ink-muted">{t("Use your points to order products from the community.")}</p>
            </div>
          </div>
          <Link
            href="/exchange-points"
            className="btn btn-primary flex items-center gap-2 whitespace-nowrap"
          >
            <strong className="tabular-nums text-lg">{(user?.points || 0).toLocaleString()}</strong>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="card mb-8">
        <div className="p-6">
          {/* Search */}
          <div className="search-toolbar mb-4">
            <label className="search-field flex-1">
              <Search className="w-5 h-5 text-ink-subtle" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder={t("Search products...")}
                aria-label={t("Search products")}
                className="bg-transparent border-none outline-none w-full text-ink placeholder:text-ink-subtle"
              />
            </label>
            {query && (
              <button
                onClick={() => setQuery("")}
                className="btn btn-ghost btn-sm p-2"
                aria-label={t("Clear search")}
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Sort & Filter Row */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label htmlFor="sort-select" className="sr-only">{t("Sort by")}</label>
              <select
                id="sort-select"
                className="input w-full appearance-none bg-surface"
                value={sort}
                onChange={e => setSort(e.target.value)}
                aria-label={t("Sort by")}
              >
                <option value="latest">{t("Latest first")}</option>
                <option value="old">{t("Oldest first")}</option>
                <option value="price">{t("Price: low to high")}</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                className={`btn btn-sm ${activeFilters ? "btn-primary" : "btn-secondary"}`}
                onClick={() => setFiltersOpen(!filtersOpen)}
                aria-expanded={filtersOpen}
                aria-label={t("Filter by material")}
              >
                <Filter className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">{t("Filters")}</span>
                {activeFilters && (
                  <span className="w-5 h-5 bg-accent-foreground text-accent text-xs font-bold rounded-full flex items-center justify-center">
                    {activeFilters}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Material Filters - Collapsible */}
          {filtersOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="mt-4 pt-4 border-t border-line"
            >
              <div className="flex items-center gap-2 mb-3">
                <Layers3 className="w-4 h-4 text-ink-subtle" aria-hidden="true" />
                <span className="font-medium text-ink">{t("All materials")}</span>
                {material && (
                  <button
                    onClick={() => setMaterial("")}
                    className="btn btn-ghost btn-sm ml-auto"
                  >
                    <X className="w-3 h-3" aria-hidden="true" />
                    <span>{t("Clear")}</span>
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2" role="group" aria-label={t("Filter by material")}>
                {["", "Paper", "Plastic", "Wood", "Metal", "Glass", "Tire", "Other"].map(value => (
                  <button
                    key={value}
                    className={`badge ${material === value ? "badge-primary" : "badge-neutral"}`}
                    onClick={() => setMaterial(value)}
                    aria-pressed={material === value}
                  >
                    {!value && <Layers3 className="w-3 h-3 mr-1" aria-hidden="true" />}
                    {t(value || "All materials")}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Results Header */}
      <div className="section-heading shelf-heading mb-6">
        <div>
          <h2>{t("Available products")}</h2>
          <span aria-live="polite" className="shelf-count text-sm text-ink-subtle">
            {records.length} {t("products")}{hasMore ? "+" : ""}
          </span>
        </div>
        {records.length > 0 && (
          <div className="shelf-tools">
            <button
              type="button"
              className="shelf-nav"
              onClick={() => scrollShelf(-1)}
              aria-label={t("Scroll products left")}
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="shelf-nav"
              onClick={() => scrollShelf(1)}
              aria-label={t("Scroll products right")}
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* Product shelf: one swipeable row so each card stays readable */}
      {records.length > 0 && (
        <div
          className="product-shelf mb-8"
          ref={shelfRef}
          role="list"
          tabIndex={0}
          aria-label={t("Available products")}
        >
          {records.map(product => (
            <div key={product.id} role="listitem" className="product-shelf-item">
              <ProductCard {...product} />
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && !records.length && (
        <div className="card card-elevated p-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-surface-alt rounded-full flex items-center justify-center">
            <ShoppingBag className="w-8 h-8 text-ink-subtle" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-semibold text-ink mb-2">{t("No products found")}</h2>
          <p className="text-ink-muted mb-6 max-w-sm mx-auto">{t("Try another search or material, or list the first product.")}</p>
          {query || material ? (
            <button className="btn btn-secondary" onClick={clearFilters}>
              <X className="w-4 h-4 mr-2" aria-hidden="true" />
              {t("Clear filters")}
            </button>
          ) : (
            <Link href="/profile?tab=sell" className="btn btn-primary">
              <Plus className="w-4 h-4 mr-2" aria-hidden="true" />
              {t("Sell a product")}
            </Link>
          )}
        </div>
      )}

      {/* Infinite Loader */}
      <InfiniteLoader loading={loading} error={error} hasMore={hasMore} onLoadMore={error && !records.length ? reload : loadMore} />
    </div>
  );
}