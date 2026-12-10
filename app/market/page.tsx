"use client";

import ProductCard from "@/components/pages/ProductCard";
import InfiniteLoader from "@/components/pages/InfiniteLoader";
import MarketNotice3D from "@/components/pages/MarketNotice3D";
import MarketScrollReveal from "@/components/pages/MarketScrollReveal";
import { useInfiniteRecords } from "@/lib/hooks/use-infinite-records";
import { useDeferredValue, useState } from "react";
import { motion } from "motion/react";
import { ArrowDownUp, Filter, Recycle, RotateCcw, Search, ShoppingBag } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Link from "next/link";
import { usePreferences } from "@/context/PreferencesContext";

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

const MATERIALS = ["Paper", "Plastic", "Wood", "Metal", "Glass", "Tire", "Other"];

export default function Market() {
  const { t, language } = usePreferences();
  const [query, setQuery] = useState("");
  const [material, setMaterial] = useState("");
  const [sort, setSort] = useState("latest");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const deferredQuery = useDeferredValue(query.trim());
  const params = new URLSearchParams({ q: deferredQuery, material, sort });
  const { records, loading, error, hasMore, loadMore, reload } = useInfiniteRecords<Product>(`/api/get-product?${params}`);

  const clearFilters = () => {
    setQuery("");
    setMaterial("");
    setSort("latest");
  };

  return (
    <div className="market-v2 page-container">
      {/* Filter bar */}
      <div className="market-toolbar card">
        <button
          type="button"
          className={`market-tool-btn ${filtersOpen ? "is-active" : ""}`}
          onClick={() => setFiltersOpen(!filtersOpen)}
          aria-expanded={filtersOpen}
        >
          <Filter size={16} /> {t("Filters")}
        </button>

        <Select value={sort} onValueChange={setSort}>
          <SelectTrigger className="market-select-trigger" aria-label={t("Sort by")}>
            <ArrowDownUp size={15} />
            <SelectValue placeholder={t("Sort by")} />
          </SelectTrigger>
          <SelectContent className="market-select-content">
            <SelectItem value="latest">{t("Latest first")}</SelectItem>
            <SelectItem value="old">{t("Oldest first")}</SelectItem>
            <SelectItem value="price">{t("Price: low to high")}</SelectItem>
          </SelectContent>
        </Select>

        <button type="button" className="market-reset" onClick={clearFilters}>
          <RotateCcw size={14} /> {t("Reset")}
        </button>

        <label className="market-search">
          <Search size={15} />
          <input
            type="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={t("Search products")}
            aria-label={t("Search products")}
          />
        </label>

      </div>

      {filtersOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="market-filter-chips card"
        >
          {MATERIALS.map(item => (
            <button
              key={item}
              type="button"
              className={`badge ${material === item ? "badge-primary" : "badge-neutral"}`}
              onClick={() => setMaterial(material === item ? "" : item)}
              aria-pressed={material === item}
            >
              {t(item)}
            </button>
          ))}
        </motion.div>
      )}

      {/* Noticeboard banner with 3D recycled objects */}
      <MarketScrollReveal depth={0.5} className="market-notice-wrap">
      <div className="market-notice card">
        <div className="market-recycle-art" aria-hidden="true">
          <span className="market-recycle-ring" />
          <Recycle size={122} strokeWidth={1.6} />
          <span className="market-recycle-leaf market-recycle-leaf-a" />
          <span className="market-recycle-leaf market-recycle-leaf-b" />
        </div>
        <div className="market-notice-copy">
          <h2 lang={language}>
            {language === "my"
              ? "ပြန်လည်အသုံးချခြင်းဖြင့် ပိုမိုကောင်းမွန်သော အနာဂတ်ကို တည်ဆောက်ကြစို့"
              : "Build a better future through recycling"}
          </h2>
          <span className="market-notice-rule" aria-hidden="true" />
          <p lang={language}>
            {language === "my"
              ? "စွန့်ပစ်ပစ္စည်းမှ ဝင်ငွေဆီသို့"
              : "From waste to income"}
          </p>
        </div>
        <MarketNotice3D />
      </div>
      </MarketScrollReveal>

      {/* Products */}
      <div className="section-heading market-section-heading">
        <div>
          <h2>{t("Available products")}</h2>
          <span className="shelf-count" aria-live="polite">{records.length} {t("products")}{hasMore ? "+" : ""}</span>
        </div>
        <Link href="/profile?tab=sell" className="market-sell-link">
          <ShoppingBag size={15} /> {t("Sell a product")}
        </Link>
      </div>

      {records.length > 0 && (
        <div className="product-grid market-product-grid" role="list">
          {records.map((product, index) => (
            <div
              key={product.id}
              role="listitem"
              className="product-grid-item"
              style={{ "--i": index } as React.CSSProperties}
            >
              <MarketScrollReveal index={index} className="market-product-reveal">
                <ProductCard {...product} variant="market" />
              </MarketScrollReveal>
            </div>
          ))}
        </div>
      )}

      {!loading && !error && !records.length && (
        <div className="card card-elevated p-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-surface-alt rounded-full flex items-center justify-center">
            <ShoppingBag className="w-8 h-8 text-ink-subtle" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-semibold text-ink mb-2">{t("No products found")}</h2>
          <p className="text-ink-muted mb-6 max-w-sm mx-auto">{t("Try another search or material, or list the first product.")}</p>
          {query || material ? (
            <button className="btn btn-secondary" onClick={clearFilters}>{t("Clear filters")}</button>
          ) : (
            <Link href="/profile?tab=sell" className="btn btn-primary">{t("Sell a product")}</Link>
          )}
        </div>
      )}

      <InfiniteLoader loading={loading} error={error} hasMore={hasMore} onLoadMore={error && !records.length ? reload : loadMore} />
    </div>
  );
}
