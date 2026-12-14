"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { apiRequest } from "@/app/lib/server";
import { CATEGORY_NAMES } from "@/app/lib/constants";
import MenuItemCard, { MenuItemCardSkeleton } from "@/app/components/MenuItemCard";
import EmptyState from "@/app/components/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const PAGE_SIZE = 9;
const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

export function MenuGridSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <MenuItemCardSkeleton key={i} />
      ))}
    </div>
  );
}

export default function MenuBrowser() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // The URL is the single source of truth for filters
  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const location = searchParams.get("location") || "";
  const sort = searchParams.get("sort") || "newest";
  const page = Math.max(parseInt(searchParams.get("page")) || 1, 1);

  const [searchText, setSearchText] = useState(search);
  const [locations, setLocations] = useState([]);
  // Results remember which query they belong to, so "loading" = "no result for this query yet"
  const [result, setResult] = useState({ query: null, items: [], total: 0, totalPages: 1, error: "" });

  // Update one or more query params (and go back to page 1 when filters change)
  const updateParams = (changes, resetPage = true) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(changes).forEach(([key, value]) => {
      if (value && value !== "all") params.set(key, value);
      else params.delete(key);
    });
    if (resetPage) params.delete("page");
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  // Debounced search: wait 400ms after the user stops typing
  useEffect(() => {
    if (searchText === search) return;
    const timer = setTimeout(() => updateParams({ search: searchText.trim() }), 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText]);

  // Load the location list once
  useEffect(() => {
    apiRequest("/locations", { auth: false }).then(setLocations).catch(() => setLocations([]));
  }, []);

  // Build the API query from the URL filters
  const apiParams = new URLSearchParams({ sort, page: String(page), limit: String(PAGE_SIZE) });
  if (search) apiParams.set("search", search);
  if (category) apiParams.set("category", category);
  if (location) apiParams.set("location", location);
  const query = apiParams.toString();

  // Load items whenever the URL filters change
  useEffect(() => {
    let ignore = false;
    apiRequest(`/menu-items?${query}`, { auth: false })
      .then((data) => !ignore && setResult({ ...data, query, error: "" }))
      .catch((err) => !ignore && setResult({ query, items: [], total: 0, totalPages: 1, error: err.message }));
    return () => {
      ignore = true;
    };
  }, [query]);

  const loading = result.query !== query;
  const error = loading ? "" : result.error;

  const hasFilters = search || category || location || sort !== "newest";
  const clearFilters = () => {
    setSearchText("");
    router.replace(pathname, { scroll: false });
  };

  return (
    <div>
      {/* Filters */}
      <div className="mb-8 grid gap-3 rounded-3xl border bg-card p-4 shadow-sm md:grid-cols-[1fr_auto_auto_auto] md:items-center">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search pizzas, sides, desserts…"
            className="pl-10"
            aria-label="Search menu items"
          />
        </div>

        <Select value={category || "all"} onValueChange={(value) => updateParams({ category: value })}>
          <SelectTrigger className="w-full md:w-52" aria-label="Category">
            <SelectValue placeholder="All categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {CATEGORY_NAMES.map((name) => (
              <SelectItem key={name} value={name}>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={location || "all"} onValueChange={(value) => updateParams({ location: value })}>
          <SelectTrigger className="w-full md:w-44" aria-label="Location">
            <SelectValue placeholder="All locations" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All locations</SelectItem>
            {locations.map((name) => (
              <SelectItem key={name} value={name}>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={sort} onValueChange={(value) => updateParams({ sort: value === "newest" ? "" : value })}>
          <SelectTrigger className="w-full md:w-48" aria-label="Sort">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="mb-5 flex min-h-8 flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {loading ? "Finding delicious things…" : `${result.total} item${result.total === 1 ? "" : "s"} found`}
        </p>
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            <X /> Clear filters
          </Button>
        )}
      </div>

      {loading ? (
        <MenuGridSkeleton />
      ) : error ? (
        <EmptyState icon="😕" title="Couldn’t load the menu" description={error} />
      ) : result.items.length === 0 ? (
        <EmptyState
          icon="🔍"
          title="No items match your search"
          description="Try a different name, category or location."
          action={<Button onClick={clearFilters}>Clear filters</Button>}
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {result.items.map((item) => (
            <MenuItemCard key={item._id} item={item} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {!loading && result.totalPages > 1 && (
        <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
          <Button
            variant="outline"
            size="icon"
            disabled={page <= 1}
            onClick={() => updateParams({ page: String(page - 1) }, false)}
            aria-label="Previous page"
          >
            <ChevronLeft />
          </Button>
          {Array.from({ length: result.totalPages }, (_, i) => i + 1).map((number) => (
            <Button
              key={number}
              variant={number === page ? "default" : "outline"}
              size="icon"
              onClick={() => updateParams({ page: String(number) }, false)}
              aria-current={number === page ? "page" : undefined}
            >
              {number}
            </Button>
          ))}
          <Button
            variant="outline"
            size="icon"
            disabled={page >= result.totalPages}
            onClick={() => updateParams({ page: String(page + 1) }, false)}
            aria-label="Next page"
          >
            <ChevronRight />
          </Button>
        </nav>
      )}
    </div>
  );
}
